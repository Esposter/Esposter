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
"""Runs the converter end to end on tiny diffusers, transformers and VAE models built from the real classes' configs.

The models have the real layers' names and call signatures, so the export, the LoRA slots, the chunked vocabulary, the
quantizer's N-split, the sharding and the measurement all run on the code the full conversion runs, in seconds. It prints
one JSON line, the last line of its output, and exits non-zero when a check fails.
"""
import copy
import json
import os
import tempfile

import numpy as np
import onnxruntime as ort
import torch
from constants import (
    ATTENTION_MASK,
    INPUT_IDS,
    LATENT,
    LATENT_CHANNELS,
    LORA_SLOT_RANK,
    MEASURE_PROMPTS,
    PROMPT_EMBEDS,
    SEQ_MULTI_OF,
    TIMESTEP,
)
from diffusers import AutoencoderKL, ZImageTransformer2DModel
from exportDecoder import DecoderGraph, export_decoder
from exportDenoiser import DenoiserGraph, export_denoiser
from exportTextEncoder import export_text_encoder
from measure import measure_build, reference_velocities, relative_difference
from quantize import quantize_file
from shardOnnxData import shard_file
from transformers import Qwen3Config, Qwen3Model

# Small enough that the tiny models' matrices need splitting into several objects, as the real ones do at the cap
# Small enough that the tiny weights split as the real ones do; the tiny graph structure is larger than any tiny weight, so
# it takes its own cap, far above the real graph's size as the hosted object cap is far above the real graph
CAP_BYTES = 8192
GRAPH_CAP_BYTES = 1 << 20
TINY_SIDE = 8
TINY_TEXT_LENGTH = 12
VOCABULARY = 300
TOLERANCE_EXPORT = 1e-3
TOLERANCE_TEXT_CHUNKS = 1e-2
TOLERANCE_QUANTIZED = 0.03
# The int4 builds round far more than int8, and on the tiny model's random weights an int4 build measures about 0.12 from
# rounding alone. This bound is a sanity check that catches a packing or unpacking error, which shows as far larger
TOLERANCE_INT4_PACKING = 0.25


def tiny_transformer() -> ZImageTransformer2DModel:
    return ZImageTransformer2DModel(
        dim=96,
        n_heads=3,
        n_kv_heads=3,
        n_layers=2,
        n_refiner_layers=1,
        in_channels=16,
        cap_feat_dim=32,
        axes_dims=[8, 12, 12],
        axes_lens=[64, 32, 32],
    )


def tiny_text_model() -> Qwen3Model:
    return Qwen3Model(
        Qwen3Config(
            vocab_size=VOCABULARY,
            hidden_size=32,
            intermediate_size=64,
            num_hidden_layers=2,
            num_attention_heads=2,
            num_key_value_heads=1,
            head_dim=16,
            max_position_embeddings=128,
        ),
    )


def tiny_vae() -> AutoencoderKL:
    return AutoencoderKL(
        in_channels=3,
        out_channels=3,
        latent_channels=16,
        block_out_channels=(8, 8),
        layers_per_block=1,
        norm_num_groups=4,
        sample_size=32,
        scaling_factor=0.3611,
        shift_factor=0.1159,
    )


def run(session: ort.InferenceSession, feeds: dict[str, np.ndarray]) -> np.ndarray:
    return session.run(None, feeds)[0]


def denoiser_feeds(latent: torch.Tensor, timestep: torch.Tensor, embeds: torch.Tensor, slot_feeds: dict) -> dict:
    return {
        LATENT: latent.numpy(),
        TIMESTEP: timestep.numpy(),
        PROMPT_EMBEDS: embeds.numpy(),
        **{name: value.numpy() for name, value in slot_feeds.items()},
    }


def main() -> None:
    torch.manual_seed(0)
    work = tempfile.mkdtemp(prefix="image-studio-convert-selftest-")
    transformer = tiny_transformer().eval()
    text_model = tiny_text_model().eval()
    vae = tiny_vae().eval()
    # Exporting adds the LoRA slots to the modules it is given, so the plain models are kept for the references
    plain_transformer = copy.deepcopy(transformer)
    plain_text_model = copy.deepcopy(text_model)
    plain_vae = copy.deepcopy(vae)

    denoiser_graph = DenoiserGraph(transformer)
    denoiser_path = export_denoiser(denoiser_graph, os.path.join(work, "denoiser"))
    text_path = export_text_encoder(text_model, os.path.join(work, "text_encoder"), CAP_BYTES)
    decoder_path = export_decoder(vae, os.path.join(work, "decoder"))

    # The graphs match their PyTorch modules on a LoRA that is applied, at a size other than the traced one
    slot_feeds = {}
    for slot, (inputs, outputs) in denoiser_graph.slots.items():
        slot_feeds[f"{slot}.down"] = torch.randn(LORA_SLOT_RANK, inputs) * 0.05
        slot_feeds[f"{slot}.up"] = torch.randn(outputs, LORA_SLOT_RANK) * 0.05
        slot_feeds[f"{slot}.scale"] = torch.tensor([0.8])
    session = ort.InferenceSession(denoiser_path, providers=["CPUExecutionProvider"])
    timestep = torch.tensor([0.4])
    latent = torch.randn(1, LATENT_CHANNELS, 6, 10)
    embeds = torch.randn(1, 9, 32)
    with torch.no_grad():
        expected = denoiser_graph(latent, timestep, embeds, tuple(slot_feeds.values())).numpy()
    export_difference = relative_difference(
        run(session, denoiser_feeds(latent, timestep, embeds, slot_feeds)),
        expected,
    )
    assert export_difference < TOLERANCE_EXPORT, f"denoiser export differs by {export_difference}"

    # A latent and a prompt whose lengths are already multiples of the padding multiple take the branch that pads nothing
    aligned_latent = torch.randn(1, LATENT_CHANNELS, 16, 16)
    aligned_embeds = torch.randn(1, SEQ_MULTI_OF, 32)
    with torch.no_grad():
        aligned_expected = denoiser_graph(
            aligned_latent, timestep, aligned_embeds, tuple(slot_feeds.values())
        ).numpy()
    aligned_difference = relative_difference(
        run(session, denoiser_feeds(aligned_latent, timestep, aligned_embeds, slot_feeds)),
        aligned_expected,
    )
    assert aligned_difference < TOLERANCE_EXPORT, f"denoiser export at aligned sizes differs by {aligned_difference}"

    # The chunked vocabulary is the table within fp16 rounding, and the text graph is its module
    input_ids = torch.randint(0, VOCABULARY, (1, TINY_TEXT_LENGTH))
    with torch.no_grad():
        plain_embeds = plain_text_model(input_ids=input_ids, output_hidden_states=True).hidden_states[-2].numpy()
    text_session = ort.InferenceSession(text_path, providers=["CPUExecutionProvider"])
    text_difference = relative_difference(
        run(text_session, {INPUT_IDS: input_ids.numpy(), ATTENTION_MASK: np.ones_like(input_ids.numpy())}),
        plain_embeds,
    )
    assert text_difference < TOLERANCE_TEXT_CHUNKS, f"text encoder export differs by {text_difference}"

    decoder_session = ort.InferenceSession(decoder_path, providers=["CPUExecutionProvider"])
    decoded = run(decoder_session, {"latent": latent.numpy()})
    with torch.no_grad():
        expected_image = DecoderGraph(plain_vae)(latent).numpy()
    decoder_difference = relative_difference(decoded, expected_image)
    assert decoder_difference < TOLERANCE_EXPORT, f"decoder export differs by {decoder_difference}"

    # Each build quantizes both graphs and shards every file to the cap
    builds = {}
    for bits in (4, 8):
        build = os.path.join(work, f"int{bits}")
        files = [
            *quantize_file(denoiser_path, build, "denoiser", bits, 32, CAP_BYTES, GRAPH_CAP_BYTES),
            *quantize_file(text_path, build, "text_encoder", bits, 32, CAP_BYTES, GRAPH_CAP_BYTES),
            *shard_file(decoder_path, build, "decoder", CAP_BYTES, GRAPH_CAP_BYTES),
        ]
        builds[bits] = (build, files)

    # The reference is the plain PyTorch transformer, on the prompts and seeds the measurement fixes
    reference = {}
    for prompt_index in range(len(MEASURE_PROMPTS)):
        prompt_ids = torch.randint(0, VOCABULARY, (1, TINY_TEXT_LENGTH))
        with torch.no_grad():
            prompt_embeds = plain_text_model(input_ids=prompt_ids, output_hidden_states=True).hidden_states[-2]
        reference[f"input_ids_{prompt_index}"] = prompt_ids.numpy()
        reference[f"prompt_embeds_{prompt_index}"] = prompt_embeds[0].numpy()
    reference.update(reference_velocities(plain_transformer, reference, TINY_SIDE))

    report = {"exportRelativeDifference": export_difference, "textChunkRelativeDifference": text_difference, "decoderRelativeDifference": decoder_difference, "builds": {}}
    for bits, (build, files) in builds.items():
        measured = measure_build(build, reference, TINY_SIDE)
        report["builds"][f"int{bits}"] = {"files": len(files), "measured": measured}
    int8 = report["builds"]["int8"]["measured"]
    assert int8["denoiserMaxRelativeDifference"] < TOLERANCE_QUANTIZED, f"int8 denoiser differs by {int8}"
    assert int8["textEncoderMaxRelativeDifference"] < TOLERANCE_QUANTIZED, f"int8 text encoder differs by {int8}"
    int4 = report["builds"]["int4"]["measured"]
    assert int4["denoiserMaxRelativeDifference"] < TOLERANCE_INT4_PACKING, f"int4 denoiser differs by {int4}"
    assert int4["textEncoderMaxRelativeDifference"] < TOLERANCE_INT4_PACKING, f"int4 text encoder differs by {int4}"

    report["ok"] = True
    print(json.dumps(report))


if __name__ == "__main__":
    main()
