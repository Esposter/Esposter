# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "diffusers==0.43.0",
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
# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/export_text_encoder.py, which is
# MIT-licensed. The notice below is the one that licence requires in every copy or substantial portion of the work.
#
# MIT License
#
# Copyright (c) 2026 joykst96
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.
"""Exports Z-Image Turbo's text encoder, Qwen3, to ONNX, returning the penultimate hidden state the pipeline conditions on.

The anima-webgpu exporter loads the encoder through transformers and exports its last hidden state. Z-Image conditions on
the state one layer before the last, as the reference pipeline's encode step reads it, so the wrapper returns that.

The vocabulary table is the one tensor the object cap cannot hold whole: at fp32 it is 1.5 GB. The lookup is rebuilt
over fp16 row chunks, each no larger than the cap, that a lookup gathers from and sums, so each chunk is one hosted
object. Its rows are the same numbers the table holds, rounded to fp16.
"""
import os

import torch
from constants import ATTENTION_MASK, INPUT_IDS, PROMPT_EMBEDS, TEXT_ENCODER_FILE_NAME, TRACE_TEXT_LENGTH
from exportOnnx import export_onnx
from torch import nn
from torch.export import Dim

FP16_BYTES = 2


class ChunkedEmbedding(nn.Module):
    """A vocabulary lookup over fp16 row chunks, each at most cap_bytes, that keeps the rows each chunk holds."""

    def __init__(self, table: torch.Tensor, cap_bytes: int):
        super().__init__()
        vocabulary, width = table.shape
        rows_per_chunk = cap_bytes // (width * FP16_BYTES)
        self.bounds = [(start, min(vocabulary, start + rows_per_chunk)) for start in range(0, vocabulary, rows_per_chunk)]
        self.chunks = nn.ParameterList(
            [nn.Parameter(table[start:stop].half(), requires_grad=False) for start, stop in self.bounds],
        )

    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:
        embedded = torch.zeros(*input_ids.shape, self.chunks[0].shape[1])
        for (start, stop), chunk in zip(self.bounds, self.chunks, strict=True):
            held = ((input_ids >= start) & (input_ids < stop)).unsqueeze(-1).float()
            local = (input_ids - start).clamp(0, stop - start - 1)
            embedded = embedded + chunk[local].float() * held
        return embedded


class TextEncoderGraph(nn.Module):
    def __init__(self, model: nn.Module, cap_bytes: int):
        super().__init__()
        self.model = model
        self.model.embed_tokens = ChunkedEmbedding(model.embed_tokens.weight.detach(), cap_bytes)

    def forward(self, input_ids: torch.Tensor, attention_mask: torch.Tensor) -> torch.Tensor:
        hidden_states = self.model(input_ids=input_ids, attention_mask=attention_mask, output_hidden_states=True).hidden_states
        return hidden_states[-2]


def export_text_encoder(model: nn.Module, out_dir: str, cap_bytes: int) -> str:
    """Writes text_encoder.onnx, and its weights beside it, into out_dir, and returns the graph's path."""
    os.makedirs(out_dir, exist_ok=True)
    graph = TextEncoderGraph(model, cap_bytes)
    input_ids = torch.ones(1, TRACE_TEXT_LENGTH, dtype=torch.long)
    attention_mask = torch.ones(1, TRACE_TEXT_LENGTH, dtype=torch.long)
    sequence = {1: Dim.DYNAMIC}
    path = os.path.join(out_dir, TEXT_ENCODER_FILE_NAME)
    export_onnx(
        graph,
        (input_ids, attention_mask),
        [INPUT_IDS, ATTENTION_MASK],
        [PROMPT_EMBEDS],
        (sequence, sequence),
        path,
    )
    return path


def load_text_encoder(snapshot: str) -> nn.Module:
    from transformers import Qwen3Model

    return Qwen3Model.from_pretrained(
        os.path.join(snapshot, "text_encoder"),
        dtype=torch.float32,
        attn_implementation="eager",
    )


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Z-Image Turbo's Qwen3 text encoder to ONNX")
    parser.add_argument("--snapshot", required=True, help="The Z-Image Turbo snapshot folder")
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--cap-bytes", type=int, required=True, help="The hosted object cap each weight must fit")
    arguments = parser.parse_args()
    print(export_text_encoder(load_text_encoder(arguments.snapshot), arguments.out_dir, arguments.cap_bytes))
