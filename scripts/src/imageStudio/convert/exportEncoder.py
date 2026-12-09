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
"""Exports Neta Lumina's VAE encoder to ONNX, with the latent's scaling and shift baked into the graph.

The encoder is the mean of the VAE's latent distribution, which is deterministic, so one picture always encodes to one
latent. The mean is shifted and scaled into the space the sampler's latent lives in, which is the inverse of what the
decoder export undoes, so an encoded picture is the latent the sampler starts from. The VAE is the one exportDecoder reads.
"""
import os

import torch
from constants import ENCODER_FILE_NAME, IMAGE, LATENT
from exportDecoder import load_vae
from exportOnnx import export_onnx
from torch import nn
from torch.export import Dim

TRACE_IMAGE_SIDE = 64


class EncoderGraph(nn.Module):
    def __init__(self, vae: nn.Module):
        super().__init__()
        self.vae = vae
        self.scaling_factor = float(vae.config.scaling_factor)
        self.shift_factor = float(vae.config.shift_factor)

    def forward(self, image: torch.Tensor) -> torch.Tensor:
        (posterior,) = self.vae.encode(image, return_dict=False)
        return (posterior.mean - self.shift_factor) * self.scaling_factor


def export_encoder(vae: nn.Module, out_dir: str) -> str:
    """Writes encoder.onnx, and its weights beside it, into out_dir, and returns the graph's path."""
    os.makedirs(out_dir, exist_ok=True)
    graph = EncoderGraph(vae)
    image = torch.randn(1, 3, TRACE_IMAGE_SIDE, TRACE_IMAGE_SIDE)
    path = os.path.join(out_dir, ENCODER_FILE_NAME)
    export_onnx(
        graph,
        (image,),
        [IMAGE],
        [LATENT],
        ({2: Dim.DYNAMIC, 3: Dim.DYNAMIC},),
        path,
    )
    return path


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Export Neta Lumina's VAE encoder to ONNX")
    parser.add_argument("--checkpoint", required=True, help="The VAE's safetensors checkpoint")
    parser.add_argument("--config", required=True, help="The VAE's config.json")
    parser.add_argument("--out-dir", required=True)
    arguments = parser.parse_args()
    print(export_encoder(load_vae(arguments.checkpoint, arguments.config), arguments.out_dir))
