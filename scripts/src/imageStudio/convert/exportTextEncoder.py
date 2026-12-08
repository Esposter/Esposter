# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "numpy==2.5.5",
#   "onnx==1.23.2",
#   "onnxruntime==1.32.0",
#   "onnxscript==0.7.2",
#   "safetensors==0.8.0",
#   "torch==2.15.0",
#   "transformers==5.24.1",
# ]
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
# Exports Neta Lumina's text encoder, Gemma 2 2B, to ONNX, returning the penultimate hidden state the Lumina2 pipeline
# conditions on (diffusers' pipeline_lumina2.py reads hidden_states[-2]). The vocabulary table is the one tensor the object
# cap cannot hold whole, so it is held in fp16 row chunks, each no larger than the cap, that a lookup gathers from and
# sums. Its rows are the checkpoint's own numbers. The weights are the checkpoint's, renamed only by dropping model.
"""Exports Neta Lumina's Gemma 2 text encoder to ONNX, with the vocabulary table held in row chunks under the object cap."""
import os

import torch
from constants import ATTENTION_MASK, INPUT_IDS, PROMPT_EMBEDS, TEXT_ENCODER_FILE_NAME, TRACE_TEXT_LENGTH
from exportOnnx import export_onnx
from torch import nn
from torch.export import Dim

FP16_BYTES = 2


class ChunkedEmbedding(nn.Module):
    """A vocabulary lookup over fp16 row chunks, each at most cap_bytes, scaled as the embedding it replaces scales."""

    def __init__(self, table: torch.Tensor, scale: float, cap_bytes: int):
        super().__init__()
        vocabulary, width = table.shape
        rows_per_chunk = cap_bytes // (width * FP16_BYTES)
        self.bounds = [(start, min(vocabulary, start + rows_per_chunk)) for start in range(0, vocabulary, rows_per_chunk)]
        self.chunks = nn.ParameterList(
            [nn.Parameter(table[start:stop].half(), requires_grad=False) for start, stop in self.bounds],
        )
        # Gemma 2 multiplies its embeddings by the square root of the width inside the embedding module, so the lookup must too
        self.scale = scale

    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:
        embedded = torch.zeros(*input_ids.shape, self.chunks[0].shape[1])
        for (start, stop), chunk in zip(self.bounds, self.chunks, strict=True):
            held = ((input_ids >= start) & (input_ids < stop)).unsqueeze(-1).float()
            local = (input_ids - start).clamp(0, stop - start - 1)
            embedded = embedded + chunk[local].float() * held
        return embedded * self.scale


class TextEncoderGraph(nn.Module):
    def __init__(self, model: nn.Module, cap_bytes: int):
        super().__init__()
        self.model = model
        embedding = model.embed_tokens
        self.model.embed_tokens = ChunkedEmbedding(embedding.weight.detach(), float(embedding.embed_scale), cap_bytes)

    def forward(self, input_ids: torch.Tensor, attention_mask: torch.Tensor) -> torch.Tensor:
        hidden_states = self.model(
            input_ids=input_ids,
            attention_mask=attention_mask,
            output_hidden_states=True,
            use_cache=False,
        ).hidden_states
        return hidden_states[-2]


def export_text_encoder(model: nn.Module, out_dir: str, cap_bytes: int) -> str:
    """Writes text_encoder.onnx, and its weights beside it, into out_dir, and returns the graph's path."""
    os.makedirs(out_dir, exist_ok=True)
    graph = TextEncoderGraph(model, cap_bytes)
    input_ids = torch.ones(1, TRACE_TEXT_LENGTH, dtype=torch.long)
    attention_mask = torch.ones(1, TRACE_TEXT_LENGTH, dtype=torch.long)
    sequence = {1: Dim.DYNAMIC}
    path = os.path.join(out_dir, TEXT_ENCODER_FILE_NAME)
    export_onnx(graph, (input_ids, attention_mask), [INPUT_IDS, ATTENTION_MASK], [PROMPT_EMBEDS], (sequence, sequence), path)
    return path


def load_text_encoder(checkpoint: str, config_path: str) -> nn.Module:
    """Builds Gemma2Model from the config and loads the checkpoint's float16 weights into it as float32, checking every name."""
    from safetensors.torch import load_file
    from transformers import AutoConfig, AutoModel

    # Eager attention, since the soft capping the Gemma 2 layers apply is only in the eager path
    config = AutoConfig.from_pretrained(os.path.dirname(config_path))
    model = AutoModel.from_config(config, attn_implementation="eager")
    state = {
        name.removeprefix("model."): tensor.float()
        for name, tensor in load_file(checkpoint).items()
        if name.startswith("model.")
    }
    missing, unexpected = model.load_state_dict(state, strict=False)
    if missing or unexpected:
        raise ValueError(f"checkpoint does not match Gemma2Model: missing {missing}, unexpected {unexpected}")
    return model.eval()


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Neta Lumina's Gemma 2 text encoder to ONNX")
    parser.add_argument("--checkpoint", required=True, help="The text encoder's safetensors checkpoint")
    parser.add_argument("--config", required=True, help="The text encoder's config.json")
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--cap-bytes", type=int, required=True, help="The hosted object cap each weight must fit")
    arguments = parser.parse_args()
    print(export_text_encoder(load_text_encoder(arguments.checkpoint, arguments.config), arguments.out_dir, arguments.cap_bytes))
