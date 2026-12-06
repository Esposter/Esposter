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
"""Measures each build against the PyTorch reference on fixed prompts, seeds and steps.

The reference is computed in two runs of PyTorch, since the encoder and the denoiser each take most of a machine's
memory at fp32: first the prompts' token ids and embeddings, then the denoiser's velocity at each measured step. A build
is then run in ONNX Runtime on the same inputs, and the relative difference of each call is its ||candidate - reference||
over ||reference||. The build's figure is the largest of its calls.
"""
import json
import os

import numpy as np
from constants import (
    ATTENTION_MASK,
    DENOISER_FILE_NAME,
    FLOW_MATCHING_SHIFT,
    FLOW_MATCHING_STEPS,
    INPUT_IDS,
    LATENT,
    LATENT_CHANNELS,
    MEASURE_LATENT_SIDE,
    MEASURE_PROMPTS,
    MEASURE_SEEDS,
    MEASURE_STEP_INDICES,
    PROMPT_EMBEDS,
    TEXT_ENCODER_FILE_NAME,
    TIMESTEP,
)


def flow_matching_sigmas(steps: int, shift: float) -> list[float]:
    """The noise levels the sampler steps through, as image-diffusion's getFlowMatchingSigmas computes them."""
    sigmas = []
    for index in range(steps):
        linear = 1.0 if steps == 1 else 1 + ((1 / steps - 1) * index) / (steps - 1)
        sigmas.append((shift * linear) / (1 + (shift - 1) * linear))
    return [*sigmas, 0.0]


def measured_timesteps() -> list[float]:
    """The timestep each measured step feeds the denoiser: one minus its sigma, the reference pipeline's normalised time."""
    sigmas = flow_matching_sigmas(FLOW_MATCHING_STEPS, FLOW_MATCHING_SHIFT)
    return [1.0 - sigmas[index] for index in MEASURE_STEP_INDICES]


def measured_latent(seed: int, side: int) -> np.ndarray:
    return np.random.default_rng(seed).standard_normal((1, LATENT_CHANNELS, side, side)).astype(np.float32)


def relative_difference(candidate: np.ndarray, reference: np.ndarray) -> float:
    return float(np.linalg.norm(candidate - reference) / np.linalg.norm(reference))


def record_text_reference(reference: dict[str, np.ndarray], index: int, text_model, input_ids) -> None:
    """Records one prompt's token ids and penultimate hidden state, the keys the reference pipeline conditions on."""
    import torch

    with torch.no_grad():
        embeds = text_model(input_ids=input_ids, output_hidden_states=True).hidden_states[-2]
    reference[f"input_ids_{index}"] = input_ids.numpy()
    reference[f"prompt_embeds_{index}"] = embeds[0].numpy()


def reference_text(text_model, tokenizer, prompts: list[str]) -> dict[str, np.ndarray]:
    """The token ids and the penultimate hidden state the reference pipeline conditions on, for each prompt."""
    reference: dict[str, np.ndarray] = {}
    for index, prompt in enumerate(prompts):
        record_text_reference(reference, index, text_model, tokenizer(prompt, return_tensors="pt").input_ids)
    return reference


def reference_velocities(transformer, reference: dict[str, np.ndarray], side: int) -> dict[str, np.ndarray]:
    """The reference velocity at each measured step, computed the way the reference pipeline's denoising loop does."""
    import torch

    velocities: dict[str, np.ndarray] = {}
    timesteps = measured_timesteps()
    for prompt_index, seed in enumerate(MEASURE_SEEDS):
        embeds = torch.from_numpy(reference[f"prompt_embeds_{prompt_index}"])
        latent = torch.from_numpy(measured_latent(seed, side))
        for step_index, timestep in enumerate(timesteps):
            with torch.no_grad():
                (predicted,) = transformer(
                    [latent[0].unsqueeze(1)],
                    torch.tensor([timestep], dtype=torch.float32),
                    [embeds],
                    return_dict=False,
                )
                velocity = -predicted[0].squeeze(1).unsqueeze(0)
            velocities[f"velocity_{prompt_index}_{step_index}"] = velocity.numpy()
    return velocities


def measure_build(build_dir: str, reference: dict[str, np.ndarray], side: int) -> dict[str, float]:
    """Runs a build's text encoder and denoiser on the reference's inputs and returns each one's largest relative difference."""
    import onnxruntime as ort

    text_session = ort.InferenceSession(os.path.join(build_dir, TEXT_ENCODER_FILE_NAME), providers=["CPUExecutionProvider"])
    denoiser_session = ort.InferenceSession(os.path.join(build_dir, DENOISER_FILE_NAME), providers=["CPUExecutionProvider"])

    # No LoRA is applied: every slot's scale is zero, so the build's base weights are what is measured
    slot_feeds = {
        slot_input.name: np.zeros(slot_input.shape, dtype=np.float32)
        for slot_input in denoiser_session.get_inputs()
        if slot_input.name not in (LATENT, TIMESTEP, PROMPT_EMBEDS)
    }
    timesteps = measured_timesteps()
    text_differences = []
    denoiser_differences = []
    for prompt_index in range(len(MEASURE_PROMPTS)):
        input_ids = reference[f"input_ids_{prompt_index}"]
        embeds = text_session.run(
            None,
            {INPUT_IDS: input_ids, ATTENTION_MASK: np.ones_like(input_ids)},
        )[0]
        text_differences.append(relative_difference(embeds[0], reference[f"prompt_embeds_{prompt_index}"]))
        # The denoiser is measured on the reference text embeddings, so its difference is its own
        reference_embeds = reference[f"prompt_embeds_{prompt_index}"][np.newaxis]

        latent = measured_latent(MEASURE_SEEDS[prompt_index], side)
        for step_index, timestep in enumerate(timesteps):
            feeds = {
                LATENT: latent,
                TIMESTEP: np.array([timestep], dtype=np.float32),
                PROMPT_EMBEDS: reference_embeds,
                **slot_feeds,
            }
            velocity = denoiser_session.run(None, feeds)[0]
            denoiser_differences.append(
                relative_difference(velocity, reference[f"velocity_{prompt_index}_{step_index}"]),
            )

    return {
        "denoiserMaxRelativeDifference": max(denoiser_differences),
        "textEncoderMaxRelativeDifference": max(text_differences),
    }


def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description="Measure a build's denoiser and text encoder against PyTorch")
    commands = parser.add_subparsers(dest="command", required=True)

    text = commands.add_parser("text-reference", help="Token ids and text embeddings from PyTorch")
    text.add_argument("--snapshot", required=True)
    text.add_argument("--out", required=True)

    denoiser = commands.add_parser("denoiser-reference", help="Denoiser velocities from PyTorch")
    denoiser.add_argument("--snapshot", required=True)
    denoiser.add_argument("--reference", required=True)
    denoiser.add_argument("--out", required=True)

    build = commands.add_parser("build", help="Measure one build's ONNX graphs")
    build.add_argument("--build-dir", required=True)
    build.add_argument("--reference", required=True)

    arguments = parser.parse_args()
    if arguments.command == "text-reference":
        from exportTextEncoder import load_text_encoder
        from transformers import AutoTokenizer

        tokenizer = AutoTokenizer.from_pretrained(os.path.join(arguments.snapshot, "tokenizer"))
        reference = reference_text(load_text_encoder(arguments.snapshot), tokenizer, MEASURE_PROMPTS)
        np.savez(arguments.out, **reference)
    elif arguments.command == "denoiser-reference":
        from exportDenoiser import load_transformer

        reference = dict(np.load(arguments.reference))
        velocities = reference_velocities(load_transformer(arguments.snapshot), reference, MEASURE_LATENT_SIDE)
        np.savez(arguments.out, **reference, **velocities)
    else:
        reference = dict(np.load(arguments.reference))
        print(json.dumps(measure_build(arguments.build_dir, reference, MEASURE_LATENT_SIDE)))


if __name__ == "__main__":
    main()
