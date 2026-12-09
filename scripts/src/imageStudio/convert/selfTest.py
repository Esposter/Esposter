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
"""Runs the converter end to end on tiny models built from the real classes: a one-layer denoiser, a two-layer Gemma 2 and a
small VAE. The export, the chunked vocabulary, the quantizer, the sharding and the measurement all run on the code the full
conversion runs, in seconds. It prints one JSON line, the last line of its output, and exits non-zero when a check fails.
"""
import copy
import json
import os
import tempfile
from types import SimpleNamespace

import numpy as np
import onnxruntime as ort
import torch
from constants import (
    ATTENTION_MASK,
    IMAGE,
    INPUT_IDS,
    LATENT,
    LATENT_CHANNELS,
    MEASURE_PROMPTS,
    PROMPT_EMBEDS,
    TIMESTEP,
)
from diffusers import AutoencoderKL
from exportDecoder import DecoderGraph, export_decoder
from exportDenoiser import NetaDenoiser, export_denoiser
from exportEncoder import EncoderGraph, export_encoder
from exportTextEncoder import export_text_encoder
from measure import (
    measure_denoiser_build,
    measure_vae_build,
    reference_text,
    reference_velocities,
    reference_vae,
    relative_difference,
)
from quantize import quantize_file
from shardOnnxData import shard_file
from transformers import Gemma2Config, Gemma2Model

# Above the largest constant the tiny denoiser holds, its rope tables, so the graphs are not split
CAP_BYTES = 262144
# Small enough that the tiny vocabulary splits into chunks, so the chunked lookup is what the check runs
TEXT_CHUNK_CAP_BYTES = 16384
GRAPH_CAP_BYTES = 1 << 20
TINY_SIDE = 8
TINY_PROMPT_LENGTH = 9
TINY_TEXT_LENGTH = 12
VOCABULARY = 300
TINY_TEXT_DIM = 32
TOLERANCE_EXPORT = 1e-3
# The picture the encoder is checked on, at a size other than its traced one, so its dynamic size is what runs
TINY_PICTURE_SHAPE = (1, 3, 48, 80)
TOLERANCE_TEXT_CHUNKS = 1e-2
TOLERANCE_QUANTIZED = 0.03
TOLERANCE_INT4_PACKING = 0.25


class TinyTokenizer:
    """Stands in for the tokenizer the measurement reads: each character is a token, so every prompt has ids in range."""

    def encode(self, text: str) -> SimpleNamespace:
        return SimpleNamespace(ids=[ord(character) % VOCABULARY for character in text])


def tiny_text_model() -> Gemma2Model:
    return Gemma2Model(
        Gemma2Config(
            vocab_size=VOCABULARY,
            hidden_size=32,
            intermediate_size=64,
            num_hidden_layers=2,
            num_attention_heads=2,
            num_key_value_heads=1,
            head_dim=16,
            max_position_embeddings=128,
        ),
    ).eval()


def tiny_vae() -> AutoencoderKL:
    return AutoencoderKL(
        in_channels=3,
        out_channels=3,
        latent_channels=LATENT_CHANNELS,
        block_out_channels=(8, 8),
        layers_per_block=1,
        norm_num_groups=4,
        sample_size=32,
        scaling_factor=0.3611,
        shift_factor=0.1159,
    )


def run(session: ort.InferenceSession, feeds: dict[str, np.ndarray]) -> np.ndarray:
    return session.run(None, feeds)[0]


def denoiser_feeds(latent: torch.Tensor, timestep: torch.Tensor, embeds: torch.Tensor) -> dict:
    return {LATENT: latent.numpy(), TIMESTEP: timestep.numpy(), PROMPT_EMBEDS: embeds.numpy()}


def self_test(work: str) -> None:
    torch.manual_seed(0)
    denoiser = NetaDenoiser(layer_count=1, refiner_count=1, text_dim=TINY_TEXT_DIM).eval()
    text_model = tiny_text_model()
    vae = tiny_vae().eval()
    # Exporting may change the modules it is given, so the plain models are kept for the references
    plain_denoiser = copy.deepcopy(denoiser)
    plain_text_model = copy.deepcopy(text_model)
    plain_vae = copy.deepcopy(vae)

    denoiser_path = export_denoiser(denoiser, os.path.join(work, "denoiser"))
    text_path = export_text_encoder(text_model, os.path.join(work, "text_encoder"), TEXT_CHUNK_CAP_BYTES)
    decoder_path = export_decoder(vae, os.path.join(work, "decoder"))
    encoder_path = export_encoder(vae, os.path.join(work, "encoder"))

    # The graphs match their PyTorch modules at a size other than the traced one
    session = ort.InferenceSession(denoiser_path, providers=["CPUExecutionProvider"])
    timestep = torch.tensor([0.4])
    latent = torch.randn(1, LATENT_CHANNELS, 6, 10)
    embeds = torch.randn(1, TINY_PROMPT_LENGTH, TINY_TEXT_DIM)
    with torch.no_grad():
        expected = denoiser(latent, timestep, embeds).numpy()
    export_difference = relative_difference(run(session, denoiser_feeds(latent, timestep, embeds)), expected)
    assert export_difference < TOLERANCE_EXPORT, f"denoiser export differs by {export_difference}"

    # The chunked vocabulary is the table within fp16 rounding, and the text graph is its module
    input_ids = torch.randint(0, VOCABULARY, (1, TINY_TEXT_LENGTH))
    with torch.no_grad():
        plain_embeds = plain_text_model(
            input_ids=input_ids, attention_mask=torch.ones_like(input_ids), output_hidden_states=True
        ).hidden_states[-2].numpy()
    text_session = ort.InferenceSession(text_path, providers=["CPUExecutionProvider"])
    text_difference = relative_difference(
        run(text_session, {INPUT_IDS: input_ids.numpy(), ATTENTION_MASK: np.ones_like(input_ids.numpy())}),
        plain_embeds,
    )
    assert text_difference < TOLERANCE_TEXT_CHUNKS, f"text encoder export differs by {text_difference}"

    decoder_session = ort.InferenceSession(decoder_path, providers=["CPUExecutionProvider"])
    decoded = run(decoder_session, {LATENT: latent.numpy()})
    with torch.no_grad():
        expected_image = DecoderGraph(plain_vae)(latent).numpy()
    decoder_difference = relative_difference(decoded, expected_image)
    assert decoder_difference < TOLERANCE_EXPORT, f"decoder export differs by {decoder_difference}"

    encoder_session = ort.InferenceSession(encoder_path, providers=["CPUExecutionProvider"])
    picture = torch.rand(TINY_PICTURE_SHAPE) * 2 - 1
    with torch.no_grad():
        expected_latent = EncoderGraph(plain_vae)(picture).numpy()
    encoder_difference = relative_difference(run(encoder_session, {IMAGE: picture.numpy()}), expected_latent)
    assert encoder_difference < TOLERANCE_EXPORT, f"encoder export differs by {encoder_difference}"

    # Each build quantizes both graphs and shards every file to the cap
    builds = {}
    for bits in (4, 8):
        build = os.path.join(work, f"int{bits}")
        files = [
            *quantize_file(denoiser_path, build, "denoiser", bits, 32, CAP_BYTES, GRAPH_CAP_BYTES),
            *quantize_file(text_path, build, "text_encoder", bits, 32, CAP_BYTES, GRAPH_CAP_BYTES),
            *shard_file(decoder_path, build, "decoder", CAP_BYTES, GRAPH_CAP_BYTES),
            *shard_file(encoder_path, build, "encoder", CAP_BYTES, GRAPH_CAP_BYTES),
        ]
        builds[bits] = (build, files)

    # The reference is the plain PyTorch modules, on the prompts and seeds the measurement fixes
    reference = reference_text(plain_text_model, TinyTokenizer(), MEASURE_PROMPTS)
    reference.update(reference_velocities(plain_denoiser, reference, TINY_SIDE))
    vae_reference = reference_vae(plain_vae, TINY_SIDE)

    report = {
        "exportRelativeDifference": export_difference,
        "textChunkRelativeDifference": text_difference,
        "decoderRelativeDifference": decoder_difference,
        "encoderRelativeDifference": encoder_difference,
        "builds": {},
    }
    for bits, (build, files) in builds.items():
        measured = {**measure_denoiser_build(build, reference, TINY_SIDE), **measure_vae_build(build, vae_reference)}
        report["builds"][f"int{bits}"] = {"files": len(files), "measured": measured}
    int8 = report["builds"]["int8"]["measured"]
    assert int8["decoderMaxRelativeDifference"] < TOLERANCE_EXPORT, f"int8 decoder differs by {int8}"
    assert int8["encoderMaxRelativeDifference"] < TOLERANCE_EXPORT, f"int8 encoder differs by {int8}"
    assert int8["encoderRoundTripMaxRelativeDifference"] < TOLERANCE_EXPORT, f"int8 round trip differs by {int8}"
    assert int8["denoiserMaxRelativeDifference"] < TOLERANCE_QUANTIZED, f"int8 denoiser differs by {int8}"
    assert int8["textEncoderMaxRelativeDifference"] < TOLERANCE_QUANTIZED, f"int8 text encoder differs by {int8}"
    int4 = report["builds"]["int4"]["measured"]
    assert int4["denoiserMaxRelativeDifference"] < TOLERANCE_INT4_PACKING, f"int4 denoiser differs by {int4}"
    assert int4["textEncoderMaxRelativeDifference"] < TOLERANCE_INT4_PACKING, f"int4 text encoder differs by {int4}"

    report["ok"] = True
    print(json.dumps(report))


def main() -> None:
    # Windows keeps a file open while an ONNX Runtime session holds it, so a folder it cannot empty is left for the system
    with tempfile.TemporaryDirectory(prefix="image-studio-convert-selftest-", ignore_cleanup_errors=True) as work:
        self_test(work)


if __name__ == "__main__":
    main()
