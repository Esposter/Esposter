# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "numpy==2.5.5",
#   "onnx==1.23.2",
#   "onnxruntime==1.32.0",
#   "onnxscript==0.7.2",
#   "safetensors==0.8.0",
#   "torch==2.15.0",
# ]
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
# The Lumina2 (NextDiT) denoiser of Neta Lumina, written for one prompt and one image at a time so it exports to ONNX
# without the data-dependent loops of diffusers' Lumina2Transformer2DModel. The blocks, the adaLN gates, the grouped query
# attention and the joint rotary embedding follow diffusers' transformer_lumina2.py, which is Apache-2.0 (Copyright 2025
# Alpha-VLLM and The HuggingFace Team, http://www.apache.org/licenses/LICENSE-2.0). The weight names are the checkpoint's
# own, so the file loads with no renaming.
"""Exports Neta Lumina's denoiser as one ONNX graph, its height, width and prompt length dynamic.

The checkpoint's top-level norm_final weight is not loaded: ComfyUI, which runs this checkpoint, normalises the final
layer with no weight of its own, and the measurement's picture check is the test of that choice.
"""
import math
import os

import torch
import torch.nn.functional as F
from constants import DENOISER_FILE_NAME, LATENT, LATENT_CHANNELS, PROMPT_EMBEDS, TIMESTEP, VELOCITY
from exportOnnx import export_onnx
from torch import nn
from torch.export import Dim

HIDDEN = 2304
HEADS = 24
KV_HEADS = 8
HEAD_DIM = HIDDEN // HEADS
FEED_FORWARD_HIDDEN = 9216
PATCH = 2
PATCHED_CHANNELS = PATCH * PATCH * LATENT_CHANNELS
TEXT_DIM = 2304
TIME_FEATURES = 256
CONDITION_DIM = 1024
LAYER_COUNT = 26
REFINER_COUNT = 2
ROPE_AXIS_DIMS = (32, 32, 32)
ROPE_THETA = 10000.0
ROPE_TABLE_LENGTH = 1024
NORM_EPS = 1e-5
FINAL_NORM_EPS = 1e-6
# The latent side and prompt length the graph is traced at: a dynamic export only needs them to be representative
TRACE_LATENT_SIDE = 16
TRACE_PROMPT_LENGTH = 16


class RMSNorm(nn.Module):
    def __init__(self, dim: int):
        super().__init__()
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + NORM_EPS) * self.weight


def rotate(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
    """Rotates each channel pair of x [1, tokens, heads, head_dim] by its position's angle, in real arithmetic."""
    pairs = x.reshape(*x.shape[:-1], -1, 2)
    first = pairs[..., 0]
    second = pairs[..., 1]
    cos = cos[None, :, None, :]
    sin = sin[None, :, None, :]
    rotated = torch.stack([first * cos - second * sin, first * sin + second * cos], dim=-1)
    return rotated.flatten(-2)


class Attention(nn.Module):
    def __init__(self):
        super().__init__()
        self.qkv = nn.Linear(HIDDEN, (HEADS + 2 * KV_HEADS) * HEAD_DIM, bias=False)
        self.out = nn.Linear(HEADS * HEAD_DIM, HIDDEN, bias=False)
        self.q_norm = RMSNorm(HEAD_DIM)
        self.k_norm = RMSNorm(HEAD_DIM)

    def forward(self, x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
        length = x.shape[1]
        query, key, value = self.qkv(x).split([HEADS * HEAD_DIM, KV_HEADS * HEAD_DIM, KV_HEADS * HEAD_DIM], dim=-1)
        query = rotate(self.q_norm(query.reshape(1, length, HEADS, HEAD_DIM)), cos, sin)
        key = rotate(self.k_norm(key.reshape(1, length, KV_HEADS, HEAD_DIM)), cos, sin)
        value = value.reshape(1, length, KV_HEADS, HEAD_DIM)
        # Each key and value head serves a group of consecutive query heads, as grouped-query attention does
        group = HEADS // KV_HEADS
        key = key.repeat_interleave(group, dim=2)
        value = value.repeat_interleave(group, dim=2)
        attended = F.scaled_dot_product_attention(query.transpose(1, 2), key.transpose(1, 2), value.transpose(1, 2))
        return self.out(attended.transpose(1, 2).reshape(1, length, HEADS * HEAD_DIM))


class FeedForward(nn.Module):
    def __init__(self):
        super().__init__()
        self.w1 = nn.Linear(HIDDEN, FEED_FORWARD_HIDDEN, bias=False)
        self.w2 = nn.Linear(FEED_FORWARD_HIDDEN, HIDDEN, bias=False)
        self.w3 = nn.Linear(HIDDEN, FEED_FORWARD_HIDDEN, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.w2(F.silu(self.w1(x)) * self.w3(x))


class Block(nn.Module):
    """A transformer block; a modulated one takes the timestep's condition as four gates and scales, an adaLN."""

    def __init__(self, modulated: bool):
        super().__init__()
        self.modulated = modulated
        self.attention = Attention()
        self.feed_forward = FeedForward()
        self.attention_norm1 = RMSNorm(HIDDEN)
        self.attention_norm2 = RMSNorm(HIDDEN)
        self.ffn_norm1 = RMSNorm(HIDDEN)
        self.ffn_norm2 = RMSNorm(HIDDEN)
        if modulated:
            self.adaLN_modulation = nn.Sequential(nn.SiLU(), nn.Linear(CONDITION_DIM, 4 * HIDDEN))

    def forward(self, x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor, condition: torch.Tensor) -> torch.Tensor:
        if not self.modulated:
            x = x + self.attention_norm2(self.attention(self.attention_norm1(x), cos, sin))
            return x + self.ffn_norm2(self.feed_forward(self.ffn_norm1(x)))

        scale_attention, gate_attention, scale_feed_forward, gate_feed_forward = (
            self.adaLN_modulation(condition).unsqueeze(1).chunk(4, dim=-1)
        )
        attended = self.attention(self.attention_norm1(x) * (1 + scale_attention), cos, sin)
        x = x + torch.tanh(gate_attention) * self.attention_norm2(attended)
        fed = self.feed_forward(self.ffn_norm1(x) * (1 + scale_feed_forward))
        return x + torch.tanh(gate_feed_forward) * self.ffn_norm2(fed)


class TimestepEmbedder(nn.Module):
    def __init__(self):
        super().__init__()
        self.mlp = nn.Sequential(
            nn.Linear(TIME_FEATURES, CONDITION_DIM),
            nn.SiLU(),
            nn.Linear(CONDITION_DIM, CONDITION_DIM),
        )

    def forward(self, timestep: torch.Tensor) -> torch.Tensor:
        half = TIME_FEATURES // 2
        frequencies = torch.exp(-math.log(10000.0) * torch.arange(half, dtype=torch.float32) / half)
        angles = timestep[:, None] * frequencies[None]
        return self.mlp(torch.cat([torch.cos(angles), torch.sin(angles)], dim=-1))


class FinalLayer(nn.Module):
    def __init__(self):
        super().__init__()
        self.adaLN_modulation = nn.Sequential(nn.SiLU(), nn.Linear(CONDITION_DIM, HIDDEN))
        self.linear = nn.Linear(HIDDEN, PATCHED_CHANNELS)


def position_ids(length: int, rows: int, columns: int) -> tuple[torch.Tensor, torch.Tensor]:
    """Each caption token's position, 0 to length-1 on the first axis, and each image token's: after the captions, then its
    row and column. Built without in-place writes, which the ONNX export traces wrongly on a symbolic length."""
    caption_index = torch.arange(length)
    zeros = torch.zeros_like(caption_index)
    caption = torch.stack([caption_index, zeros, zeros], dim=1)
    row_ids = torch.arange(rows).view(-1, 1).expand(rows, columns).reshape(-1)
    column_ids = torch.arange(columns).view(1, -1).expand(rows, columns).reshape(-1)
    image = torch.stack([torch.zeros_like(row_ids) + length, row_ids, column_ids], dim=1)
    return caption, image


def rope_tables() -> tuple[torch.Tensor, torch.Tensor]:
    """Each axis's cos and sin table, [axes, positions, channel pairs], computed in float64 and held as float32."""
    cos_tables = []
    sin_tables = []
    for axis_dim in ROPE_AXIS_DIMS:
        frequencies = 1.0 / (ROPE_THETA ** (torch.arange(0, axis_dim, 2, dtype=torch.float64) / axis_dim))
        angles = torch.outer(torch.arange(ROPE_TABLE_LENGTH, dtype=torch.float64), frequencies)
        cos_tables.append(angles.cos().float())
        sin_tables.append(angles.sin().float())
    return torch.stack(cos_tables), torch.stack(sin_tables)


class NetaDenoiser(nn.Module):
    """The velocity the sampler steps along, for one latent [1, 16, h, w], timestep [1] and prompt [1, length, 2304].

    The timestep is one minus the sampler's sigma. The output is the negated network output, as the sampler reads it.
    """

    def __init__(self, layer_count: int = LAYER_COUNT, refiner_count: int = REFINER_COUNT, text_dim: int = TEXT_DIM):
        super().__init__()
        self.x_embedder = nn.Linear(PATCHED_CHANNELS, HIDDEN)
        self.t_embedder = TimestepEmbedder()
        self.cap_embedder = nn.Sequential(RMSNorm(text_dim), nn.Linear(text_dim, HIDDEN))
        self.noise_refiner = nn.ModuleList([Block(modulated=True) for _ in range(refiner_count)])
        self.context_refiner = nn.ModuleList([Block(modulated=False) for _ in range(refiner_count)])
        self.layers = nn.ModuleList([Block(modulated=True) for _ in range(layer_count)])
        self.final_layer = FinalLayer()
        cos_tables, sin_tables = rope_tables()
        self.register_buffer("rope_cos", cos_tables, persistent=False)
        self.register_buffer("rope_sin", sin_tables, persistent=False)

    def rope(self, ids: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        """Cos and sin of each token's three position ids, one axis's table per group of channel pairs."""
        cos = torch.cat([self.rope_cos[axis][ids[:, axis]] for axis in range(len(ROPE_AXIS_DIMS))], dim=-1)
        sin = torch.cat([self.rope_sin[axis][ids[:, axis]] for axis in range(len(ROPE_AXIS_DIMS))], dim=-1)
        return cos, sin

    def forward(self, latent: torch.Tensor, timestep: torch.Tensor, prompt_embeds: torch.Tensor) -> torch.Tensor:
        height = latent.shape[2]
        width = latent.shape[3]
        rows = height // PATCH
        columns = width // PATCH
        length = prompt_embeds.shape[1]
        condition = self.t_embedder(timestep)

        caption_ids, image_ids = position_ids(length, rows, columns)
        caption_cos, caption_sin = self.rope(caption_ids)
        image_cos, image_sin = self.rope(image_ids)

        caption = self.cap_embedder(prompt_embeds)
        for block in self.context_refiner:
            caption = block(caption, caption_cos, caption_sin, condition)
        patches = (
            latent.reshape(1, LATENT_CHANNELS, rows, PATCH, columns, PATCH)
            .permute(0, 2, 4, 3, 5, 1)
            .flatten(3)
            .flatten(1, 2)
        )
        image = self.x_embedder(patches)
        for block in self.noise_refiner:
            image = block(image, image_cos, image_sin, condition)

        joint = torch.cat([caption, image], dim=1)
        joint_cos = torch.cat([caption_cos, image_cos], dim=0)
        joint_sin = torch.cat([caption_sin, image_sin], dim=0)
        for block in self.layers:
            joint = block(joint, joint_cos, joint_sin, condition)

        image = joint[:, length:]
        scale = self.final_layer.adaLN_modulation(condition)
        image = self.final_layer.linear(F.layer_norm(image, (HIDDEN,), eps=FINAL_NORM_EPS) * (1 + scale[:, None]))
        velocity = (
            image.reshape(1, rows, columns, PATCH, PATCH, LATENT_CHANNELS)
            .permute(0, 5, 1, 3, 2, 4)
            .reshape(1, LATENT_CHANNELS, height, width)
        )
        return -velocity


def load_denoiser(checkpoint: str) -> NetaDenoiser:
    """Loads the checkpoint's bfloat16 weights into the float32 module, and checks every name is used."""
    from safetensors.torch import load_file

    state = {name: tensor.float() for name, tensor in load_file(checkpoint).items()}
    state.pop("norm_final.weight")
    model = NetaDenoiser()
    missing, unexpected = model.load_state_dict(state, strict=False)
    if unexpected or any(name not in ("rope_cos", "rope_sin") for name in missing):
        raise ValueError(f"checkpoint does not match the denoiser: missing {missing}, unexpected {unexpected}")
    return model.eval()


def export_denoiser(model: NetaDenoiser, out_dir: str) -> str:
    """Writes denoiser.onnx, and its weights beside it, into out_dir, and returns the graph's path."""
    os.makedirs(out_dir, exist_ok=True)
    latent = torch.randn(1, LATENT_CHANNELS, TRACE_LATENT_SIDE, TRACE_LATENT_SIDE)
    timestep = torch.tensor([0.5])
    prompt_embeds = torch.randn(1, TRACE_PROMPT_LENGTH, model.cap_embedder[0].weight.shape[0])
    dynamic_shapes = ({2: Dim.DYNAMIC, 3: Dim.DYNAMIC}, None, {1: Dim.DYNAMIC})
    path = os.path.join(out_dir, DENOISER_FILE_NAME)
    export_onnx(model, (latent, timestep, prompt_embeds), [LATENT, TIMESTEP, PROMPT_EMBEDS], [VELOCITY], dynamic_shapes, path)
    return path


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Neta Lumina's denoiser to ONNX")
    parser.add_argument("--checkpoint", required=True, help="The denoiser's safetensors checkpoint")
    parser.add_argument("--out-dir", required=True)
    arguments = parser.parse_args()
    print(export_denoiser(load_denoiser(arguments.checkpoint), arguments.out_dir))
