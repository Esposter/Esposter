# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "diffusers==0.43.0",
#   "numpy==2.5.5",
#   "onnxruntime==1.32.0",
#   "tokenizers==0.23.1",
#   "torch==2.15.0",
#   "safetensors==0.8.0",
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

import numpy as np
from constants import (
    ATTENTION_MASK,
    DECODER_FILE_NAME,
    DENOISER_FILE_NAME,
    INPUT_IDS,
    LATENT,
    LATENT_CHANNELS,
    LINEAR_QUADRATIC_THRESHOLD_NOISE,
    MEASURE_LATENT_SIDE,
    MEASURE_PROMPTS,
    MEASURE_SCHEDULE_STEPS,
    MEASURE_SEEDS,
    MEASURE_STEP_INDICES,
    PROMPT_EMBEDS,
    TEXT_ENCODER_FILE_NAME,
    TIMESTEP,
)


def linear_quadratic_sigmas(steps: int) -> list[float]:
    """ComfyUI's linear_quadratic schedule, as image-diffusion's getLinearQuadraticSigmas computes it."""
    if steps == 1:
        return [1.0, 0.0]
    linear_steps = steps // 2
    linear = [i * LINEAR_QUADRATIC_THRESHOLD_NOISE / linear_steps for i in range(linear_steps)]
    difference = linear_steps - LINEAR_QUADRATIC_THRESHOLD_NOISE * steps
    quadratic_steps = steps - linear_steps
    quadratic_coefficient = difference / (linear_steps * quadratic_steps**2)
    linear_coefficient = LINEAR_QUADRATIC_THRESHOLD_NOISE / linear_steps - 2 * difference / quadratic_steps**2
    constant = quadratic_coefficient * linear_steps**2
    quadratic = [
        quadratic_coefficient * index**2 + linear_coefficient * index + constant for index in range(linear_steps, steps)
    ]
    return [1.0 - value for value in linear + quadratic + [1.0]]


def measured_timesteps() -> list[float]:
    """The timestep each measured step feeds the denoiser: one minus its sigma, the reference pipeline's normalised time."""
    sigmas = linear_quadratic_sigmas(MEASURE_SCHEDULE_STEPS)
    return [1.0 - sigmas[index] for index in MEASURE_STEP_INDICES]


def measured_latent(seed: int, side: int) -> np.ndarray:
    return np.random.default_rng(seed).standard_normal((1, LATENT_CHANNELS, side, side)).astype(np.float32)


def relative_difference(candidate: np.ndarray, reference: np.ndarray) -> float:
    return float(np.linalg.norm(candidate - reference) / np.linalg.norm(reference))


def reference_text(text_model, tokenizer, prompts: list[str]) -> dict[str, np.ndarray]:
    """The token ids and the penultimate hidden state the reference pipeline conditions on, for each prompt."""
    import torch

    reference: dict[str, np.ndarray] = {}
    for index, prompt in enumerate(prompts):
        input_ids = np.array([tokenizer.encode(prompt).ids], dtype=np.int64)
        with torch.no_grad():
            embeds = text_model(
                input_ids=torch.from_numpy(input_ids),
                attention_mask=torch.ones(1, input_ids.shape[1], dtype=torch.long),
                output_hidden_states=True,
                use_cache=False,
            ).hidden_states[-2]
        reference[f"input_ids_{index}"] = input_ids
        reference[f"prompt_embeds_{index}"] = embeds[0].numpy()
    return reference


def reference_velocities(denoiser, reference: dict[str, np.ndarray], side: int) -> dict[str, np.ndarray]:
    """The reference velocity at each measured step, from the module the export wraps."""
    import torch

    velocities: dict[str, np.ndarray] = {}
    timesteps = measured_timesteps()
    for prompt_index, seed in enumerate(MEASURE_SEEDS):
        embeds = torch.from_numpy(reference[f"prompt_embeds_{prompt_index}"])[None]
        latent = torch.from_numpy(measured_latent(seed, side))
        for step_index, timestep in enumerate(timesteps):
            with torch.no_grad():
                velocity = denoiser(latent, torch.tensor([timestep], dtype=torch.float32), embeds)
            velocities[f"velocity_{prompt_index}_{step_index}"] = velocity.numpy()
    return velocities


def reference_decoded(vae, side: int) -> dict[str, np.ndarray]:
    """The image the decoder makes from a fixed latent, from the module the export wraps, with the same scaling it bakes in."""
    import torch

    latent = measured_latent(MEASURE_SEEDS[0], side)
    with torch.no_grad():
        image = vae.decode(
            torch.from_numpy(latent) / vae.config.scaling_factor + vae.config.shift_factor, return_dict=False
        )[0]
    return {"decoder_latent": latent, "decoder_image": image.numpy()}


def measure_build(build_dir: str, reference: dict[str, np.ndarray], side: int) -> dict[str, float]:
    """Runs a build's text encoder, denoiser and decoder on the reference's inputs and returns each one's largest relative difference."""
    import onnxruntime as ort

    text_session = ort.InferenceSession(
        f"{build_dir}/{TEXT_ENCODER_FILE_NAME}", providers=["CPUExecutionProvider"]
    )
    denoiser_session = ort.InferenceSession(f"{build_dir}/{DENOISER_FILE_NAME}", providers=["CPUExecutionProvider"])
    decoder_session = ort.InferenceSession(f"{build_dir}/{DECODER_FILE_NAME}", providers=["CPUExecutionProvider"])
    decoded = decoder_session.run(None, {LATENT: reference["decoder_latent"]})[0]
    decoder_difference = relative_difference(decoded, reference["decoder_image"])

    timesteps = measured_timesteps()
    text_differences = []
    denoiser_differences = []
    for prompt_index in range(len(MEASURE_PROMPTS)):
        input_ids = reference[f"input_ids_{prompt_index}"]
        embeds = text_session.run(None, {INPUT_IDS: input_ids, ATTENTION_MASK: np.ones_like(input_ids)})[0]
        text_differences.append(relative_difference(embeds[0], reference[f"prompt_embeds_{prompt_index}"]))
        # The denoiser is measured on the reference text embeddings, so its difference is its own
        reference_embeds = reference[f"prompt_embeds_{prompt_index}"][np.newaxis]

        latent = measured_latent(MEASURE_SEEDS[prompt_index], side)
        for step_index, timestep in enumerate(timesteps):
            feeds = {
                LATENT: latent,
                TIMESTEP: np.array([timestep], dtype=np.float32),
                PROMPT_EMBEDS: reference_embeds,
            }
            velocity = denoiser_session.run(None, feeds)[0]
            denoiser_differences.append(
                relative_difference(velocity, reference[f"velocity_{prompt_index}_{step_index}"]),
            )

    return {
        "decoderMaxRelativeDifference": decoder_difference,
        "denoiserMaxRelativeDifference": max(denoiser_differences),
        "textEncoderMaxRelativeDifference": max(text_differences),
    }


def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description="Measure a build's denoiser and text encoder against PyTorch")
    commands = parser.add_subparsers(dest="command", required=True)

    text = commands.add_parser("text-reference", help="Token ids and text embeddings from PyTorch")
    text.add_argument("--checkpoint", required=True)
    text.add_argument("--config", required=True)
    text.add_argument("--tokenizer", required=True)
    text.add_argument("--out", required=True)

    denoiser = commands.add_parser("denoiser-reference", help="Denoiser velocities from PyTorch")
    denoiser.add_argument("--checkpoint", required=True)
    denoiser.add_argument("--reference", required=True)
    denoiser.add_argument("--out", required=True)

    decoder = commands.add_parser("decoder-reference", help="Decoded image from PyTorch")
    decoder.add_argument("--checkpoint", required=True)
    decoder.add_argument("--config", required=True)
    decoder.add_argument("--reference", required=True)
    decoder.add_argument("--out", required=True)

    build = commands.add_parser("build", help="Measure one build's ONNX graphs")
    build.add_argument("--build-dir", required=True)
    build.add_argument("--reference", required=True)

    arguments = parser.parse_args()
    if arguments.command == "text-reference":
        from exportTextEncoder import load_text_encoder
        from tokenizers import Tokenizer

        tokenizer = Tokenizer.from_file(arguments.tokenizer)
        reference = reference_text(
            load_text_encoder(arguments.checkpoint, arguments.config), tokenizer, MEASURE_PROMPTS
        )
        np.savez(arguments.out, **reference)
    elif arguments.command == "denoiser-reference":
        from exportDenoiser import load_denoiser

        reference = dict(np.load(arguments.reference))
        velocities = reference_velocities(load_denoiser(arguments.checkpoint), reference, MEASURE_LATENT_SIDE)
        np.savez(arguments.out, **reference, **velocities)
    elif arguments.command == "decoder-reference":
        from exportDecoder import load_vae

        reference = dict(np.load(arguments.reference))
        decoded = reference_decoded(load_vae(arguments.checkpoint, arguments.config), MEASURE_LATENT_SIDE)
        np.savez(arguments.out, **reference, **decoded)
    else:
        reference = dict(np.load(arguments.reference))
        print(json.dumps(measure_build(arguments.build_dir, reference, MEASURE_LATENT_SIDE)))


if __name__ == "__main__":
    main()
