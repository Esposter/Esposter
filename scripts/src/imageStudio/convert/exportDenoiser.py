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
# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/export_dit.py, which is MIT-licensed.
# The notice below is the one that licence requires in every copy or substantial portion of the work.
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
"""Exports Z-Image Turbo's denoiser, with a LoRA slot beside each targeted layer, as one ONNX graph.

The anima-webgpu exporter wraps a ComfyUI model and feeds it fixed-size inputs. This one wraps diffusers'
ZImageTransformer2DModel in the call the reference pipeline makes: the latent is one frame of a list, the prompt
embeddings are a list, and the output is negated into the velocity the sampler steps along. The graph takes the timestep
as the pipeline's normalised time, one minus the step's sigma, and the image size is dynamic, so one graph serves every
size the page offers.
"""
import os

import torch
from addLoraSlots import LoraSlotLinear, add_lora_slots, slot_input_names
from constants import (
    DENOISER_FILE_NAME,
    LATENT,
    LATENT_CHANNELS,
    LORA_SLOT_RANK,
    PROMPT_EMBEDS,
    TIMESTEP,
    TRACE_TEXT_LENGTH,
    VELOCITY,
)
from exportOnnx import export_onnx
from exportPatches import export_patches
from torch import nn
from torch.export import Dim

# The latent side the graph is traced at: a dynamic export only needs it to be representative, and it keeps the trace
# quick
TRACE_LATENT_SIDE = 16


class DenoiserGraph(nn.Module):
    """The transformer as the sessions call it: latent, timestep, prompt embeddings and each slot's three inputs in."""

    def __init__(self, transformer: nn.Module):
        super().__init__()
        self.transformer = transformer
        self.slots = add_lora_slots(transformer)

    def forward(
        self,
        latent: torch.Tensor,
        timestep: torch.Tensor,
        prompt_embeds: torch.Tensor,
        slot_tensors: tuple[torch.Tensor, ...],
    ) -> torch.Tensor:
        # The feeds are set on the layers of the transformer this call runs, so a layer always reads the feeds of its
        # own call
        layers = {module.slot: module for module in self.transformer.modules() if isinstance(module, LoraSlotLinear)}
        for index, slot in enumerate(self.slots):
            layers[slot].feeds = (slot_tensors[3 * index], slot_tensors[3 * index + 1], slot_tensors[3 * index + 2])
        (predicted,) = self.transformer([latent[0].unsqueeze(1)], timestep, [prompt_embeds[0]], return_dict=False)
        return -predicted[0].squeeze(1).unsqueeze(0)


def export_denoiser(graph: DenoiserGraph, out_dir: str) -> str:
    """Writes denoiser.onnx, and its weights beside it, into out_dir, and returns the graph's path."""
    os.makedirs(out_dir, exist_ok=True)
    cap_dimension = graph.transformer.config.cap_feat_dim
    latent = torch.randn(1, LATENT_CHANNELS, TRACE_LATENT_SIDE, TRACE_LATENT_SIDE)
    timestep = torch.tensor([0.5])
    prompt_embeds = torch.randn(1, TRACE_TEXT_LENGTH, cap_dimension)
    slot_tensors: list[torch.Tensor] = []
    input_names = [LATENT, TIMESTEP, PROMPT_EMBEDS]
    for slot, (inputs, outputs) in graph.slots.items():
        slot_tensors.extend(
            [
                torch.randn(LORA_SLOT_RANK, inputs) * 0.01,
                torch.randn(outputs, LORA_SLOT_RANK) * 0.01,
                torch.ones(1),
            ],
        )
        input_names.extend(slot_input_names(slot))
    dynamic_shapes = ({2: Dim.DYNAMIC, 3: Dim.DYNAMIC}, None, {1: Dim.DYNAMIC}, tuple(None for _ in slot_tensors))
    path = os.path.join(out_dir, DENOISER_FILE_NAME)
    with export_patches(graph.transformer):
        export_onnx(
            graph,
            (latent, timestep, prompt_embeds, tuple(slot_tensors)),
            input_names,
            [VELOCITY],
            dynamic_shapes,
            path,
        )
    return path


def load_transformer(snapshot: str) -> nn.Module:
    from diffusers import ZImageTransformer2DModel

    return ZImageTransformer2DModel.from_pretrained(os.path.join(snapshot, "transformer"), dtype=torch.float32)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Z-Image Turbo's denoiser with its LoRA slots to ONNX")
    parser.add_argument("--snapshot", required=True, help="The Z-Image Turbo snapshot folder")
    parser.add_argument("--out-dir", required=True)
    arguments = parser.parse_args()
    print(export_denoiser(DenoiserGraph(load_transformer(arguments.snapshot)), arguments.out_dir))
