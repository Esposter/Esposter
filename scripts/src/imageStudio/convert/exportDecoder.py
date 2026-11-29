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
# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/export_vae_decoder.py, which is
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
"""Exports Z-Image Turbo's VAE decoder to ONNX, with the latent's scaling and shift baked into the graph.

As in the anima-webgpu decoder, the latent is un-normalised inside the graph, so the page hands the sampler's final latent
straight over and reads back the image in [-1, 1]. The values are the ones the reference pipeline applies: the latent
divided by the VAE's scaling factor, then the shift added. anima-webgpu's causal-convolution patch is specific to the Wan
VAE and does not apply to this two-dimensional autoencoder, so it is not carried over.
"""
import os

import torch
from constants import DECODER_FILE_NAME, IMAGE, LATENT
from exportOnnx import export_onnx
from torch import nn
from torch.export import Dim

TRACE_LATENT_SIDE = 8


class DecoderGraph(nn.Module):
    def __init__(self, vae: nn.Module):
        super().__init__()
        self.vae = vae
        self.scaling_factor = float(vae.config.scaling_factor)
        self.shift_factor = float(vae.config.shift_factor)

    def forward(self, latent: torch.Tensor) -> torch.Tensor:
        (image,) = self.vae.decode(latent / self.scaling_factor + self.shift_factor, return_dict=False)
        return image


def export_decoder(vae: nn.Module, out_dir: str) -> str:
    """Writes decoder.onnx, and its weights beside it, into out_dir, and returns the graph's path."""
    os.makedirs(out_dir, exist_ok=True)
    graph = DecoderGraph(vae)
    latent = torch.randn(1, vae.config.latent_channels, TRACE_LATENT_SIDE, TRACE_LATENT_SIDE)
    path = os.path.join(out_dir, DECODER_FILE_NAME)
    export_onnx(
        graph,
        (latent,),
        [LATENT],
        [IMAGE],
        ({2: Dim.DYNAMIC, 3: Dim.DYNAMIC},),
        path,
    )
    return path


def load_vae(snapshot: str) -> nn.Module:
    from diffusers import AutoencoderKL

    return AutoencoderKL.from_pretrained(os.path.join(snapshot, "vae"), dtype=torch.float32)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Z-Image Turbo's VAE decoder to ONNX")
    parser.add_argument("--snapshot", required=True, help="The Z-Image Turbo snapshot folder")
    parser.add_argument("--out-dir", required=True)
    arguments = parser.parse_args()
    print(export_decoder(load_vae(arguments.snapshot), arguments.out_dir))
