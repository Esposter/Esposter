# Adapted from diffusers' models/transformers/transformer_z_image.py, which is licensed under the Apache License,
# Version 2.0 (Copyright 2025 Alibaba Z-Image Team and The HuggingFace Team,
# http://www.apache.org/licenses/LICENSE-2.0). The attention processor, the rotary embedding and the padding helper
# below are rewritten for ONNX, which has no complex tensors and
# needs no length fixed by a Python int; the notice above covers the code they reproduce.
"""Patches that let diffusers' Z-Image transformer export to ONNX, applied for the export and undone after it.

ONNX has no complex tensors, so the rotary embedding is held as cos and sin pairs and applied in real arithmetic. A
Python len() on a tensor converts its length to an int and fixes a dynamic dimension, so the length is read from the
shape. The padding branch on a symbolic length is taken unconditionally, since an empty pad adds no rows. Each patch
gives the numbers the original gives, which the self-test checks against the PyTorch reference.
"""

import builtins
import sys
from contextlib import contextmanager

import torch
from constants import SEQ_MULTI_OF
from diffusers.models.attention_dispatch import dispatch_attention_fn
from diffusers.models.attention_processor import Attention


def symbolic_len(value):
    """len() that keeps a tensor's leading length symbolic, and is the builtin for anything else."""
    if isinstance(value, torch.Tensor):
        return value.shape[0]
    return builtins.len(value)


def pad_with_ids_branchless(self, feat, pos_grid_size, pos_start, device, noise_mask_val=None):
    """diffusers' _pad_with_ids with its `pad_len > 0` branch taken unconditionally."""
    ori_len = feat.shape[0]
    pad_len = (-ori_len) % SEQ_MULTI_OF
    total_len = ori_len + pad_len
    ori_pos_ids = self.create_coordinate_grid(size=pos_grid_size, start=pos_start, device=device).flatten(0, 2)
    pad_pos_ids = (
        self.create_coordinate_grid(size=(1, 1, 1), start=(0, 0, 0), device=device).flatten(0, 2).repeat(pad_len, 1)
    )
    pos_ids = torch.cat([ori_pos_ids, pad_pos_ids], dim=0)
    padded_feat = torch.cat([feat, feat[-1:].repeat(pad_len, 1)], dim=0)
    pad_mask = torch.cat(
        [
            torch.zeros(ori_len, dtype=torch.bool, device=device),
            torch.ones(pad_len, dtype=torch.bool, device=device),
        ],
    )
    noise_mask = [noise_mask_val] * total_len if noise_mask_val is not None else None
    return padded_feat, pos_ids, pad_mask, total_len, noise_mask


def real_table(dim, end, theta):
    """The rotation of each position for one axis, as [end, dim / 2, 2] cos and sin pairs."""
    freqs = 1.0 / (theta ** (torch.arange(0, dim, 2, dtype=torch.float64) / dim))
    angles = torch.outer(torch.arange(end, dtype=torch.float64), freqs).float()
    return torch.stack([torch.cos(angles), torch.sin(angles)], dim=-1)


class RealRopeEmbedder:
    """RopeEmbedder's table held as cos and sin pairs, indexed the same way and returning [positions, channels, 2]."""

    def __init__(self, source):
        self.tables = [real_table(dim, end, source.theta) for dim, end in zip(source.axes_dims, source.axes_lens)]

    def __call__(self, ids):
        return torch.cat(
            [self.tables[axis][ids[:, axis].long()] for axis in range(len(self.tables))],
            dim=-2,
        )


def rotate_real(x_in, freqs):
    """Each channel pair multiplied by its rotation, in the interleaved order view_as_real gives."""
    x = x_in.float().reshape(*x_in.shape[:-1], -1, 2)
    cos = freqs[..., 0].unsqueeze(2)
    sin = freqs[..., 1].unsqueeze(2)
    even = x[..., 0] * cos - x[..., 1] * sin
    odd = x[..., 0] * sin + x[..., 1] * cos
    return torch.stack([even, odd], dim=-1).flatten(3).type_as(x_in)


class RealRopeAttnProcessor:
    """ZSingleStreamAttnProcessor with its rotary embedding in real arithmetic."""

    _attention_backend = None
    _parallel_config = None

    def __call__(
        self,
        attn: Attention,
        hidden_states,
        encoder_hidden_states=None,
        attention_mask=None,
        freqs_cis=None,
    ):
        query = attn.to_q(hidden_states).unflatten(-1, (attn.heads, -1))
        key = attn.to_k(hidden_states).unflatten(-1, (attn.heads, -1))
        value = attn.to_v(hidden_states).unflatten(-1, (attn.heads, -1))
        if attn.norm_q is not None:
            query = attn.norm_q(query)
        if attn.norm_k is not None:
            key = attn.norm_k(key)
        if freqs_cis is not None:
            query = rotate_real(query, freqs_cis)
            key = rotate_real(key, freqs_cis)
        dtype = query.dtype
        query, key = query.to(dtype), key.to(dtype)
        if attention_mask is not None and attention_mask.ndim == 2:
            attention_mask = attention_mask[:, None, None, :]
        hidden_states = dispatch_attention_fn(
            query,
            key,
            value,
            attn_mask=attention_mask,
            dropout_p=0.0,
            is_causal=False,
            backend=self._attention_backend,
            parallel_config=self._parallel_config,
        )
        output = attn.to_out[0](hidden_states.flatten(2, 3).to(dtype))
        if len(attn.to_out) > 1:
            output = attn.to_out[1](output)
        return output


@contextmanager
def export_patches(transformer):
    """Applies the export's patches to transformer, and restores its own code and state once the export has run."""
    transformer_class = type(transformer)
    transformer_module = sys.modules[transformer_class.__module__]
    original_pad_with_ids = transformer_class._pad_with_ids
    original_rope_embedder = transformer.rope_embedder
    attentions = [
        module
        for module in transformer.modules()
        if isinstance(module, Attention) and isinstance(module.processor, transformer_module.ZSingleStreamAttnProcessor)
    ]
    original_processors = [attention.processor for attention in attentions]
    try:
        transformer_class._pad_with_ids = pad_with_ids_branchless
        # diffusers reads len() as a global of its transformer module, so a name defined there shadows the builtin
        transformer_module.len = symbolic_len
        transformer.rope_embedder = RealRopeEmbedder(original_rope_embedder)
        for attention in attentions:
            attention.set_processor(RealRopeAttnProcessor())
        yield transformer
    finally:
        transformer_module.__dict__.pop("len", None)
        transformer_class._pad_with_ids = original_pad_with_ids
        transformer.rope_embedder = original_rope_embedder
        for attention, processor in zip(attentions, original_processors):
            attention.set_processor(processor)
