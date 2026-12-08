# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "diffusers==0.43.0",
#   "numpy==2.5.5",
#   "onnx==1.23.2",
#   "onnxruntime==1.32.0",
#   "onnxscript==0.7.2",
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
"""Exports Neta Lumina's VAE decoder to ONNX, with the latent's scaling and shift baked into the graph.

The VAE is FLUX.1-schnell's autoencoder, whose weights are Apache-2.0 and whose configuration the checkpoint's VAE folder
carries. The latent is un-normalised inside the graph, so the sampler's final latent is handed over as it is and the image
comes back in [-1, 1].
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


def load_vae(checkpoint: str, config_path: str) -> nn.Module:
    from diffusers import AutoencoderKL

    return AutoencoderKL.from_single_file(checkpoint, config=os.path.dirname(config_path), torch_dtype=torch.float32)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Neta Lumina's VAE decoder to ONNX")
    parser.add_argument("--checkpoint", required=True, help="The VAE's safetensors checkpoint")
    parser.add_argument("--config", required=True, help="The VAE's config.json")
    parser.add_argument("--out-dir", required=True)
    arguments = parser.parse_args()
    print(export_decoder(load_vae(arguments.checkpoint, arguments.config), arguments.out_dir))
