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
"""Measures each build against the PyTorch reference on fixed prompts, seeds, steps and pictures.

The reference is computed in separate runs of PyTorch, since the text encoder and the denoiser each take most of a
machine's memory at fp32: first the prompts' token ids and embeddings, then the denoiser's velocity at each measured
step, and separately the autoencoder's decoded latent, encoded picture and round trip. A build is then run in ONNX
Runtime on the same inputs, and the relative difference of each call is its ||candidate - reference|| over
||reference||. The build's figure is the largest of its calls.
"""
import json

import numpy as np
from constants import (
    ATTENTION_MASK,
    DECODER_FILE_NAME,
    DENOISER_FILE_NAME,
    ENCODER_FILE_NAME,
    IMAGE,
    INPUT_IDS,
    LATENT,
    LATENT_CHANNELS,
    LATENT_DOWNSCALE,
    LINEAR_QUADRATIC_SIGMAS,
    MEASURE_LATENT_SIDE,
    MEASURE_PICTURE_SEED,
    MEASURE_PROMPTS,
    MEASURE_SEEDS,
    MEASURE_STEP_INDICES,
    PROMPT_EMBEDS,
    TEXT_ENCODER_FILE_NAME,
    TIMESTEP,
)


def measured_timesteps() -> list[float]:
    """The timestep each measured step feeds the denoiser: one minus its sigma, the reference pipeline's normalised time."""
    return [1.0 - LINEAR_QUADRATIC_SIGMAS[index] for index in MEASURE_STEP_INDICES]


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


def measured_picture(side: int) -> np.ndarray:
    """The picture the encoder is measured on: uniform noise in [-1, 1], fixed by its seed."""
    return np.random.default_rng(MEASURE_PICTURE_SEED).uniform(-1.0, 1.0, (1, 3, side, side)).astype(np.float32)


def reference_vae(vae, latent_side: int) -> dict[str, np.ndarray]:
    """The autoencoder's reference, from the module the exports wrap, with the scaling and shift they bake in: the image
    the decoder makes from a fixed latent, the latent the encoder makes from a fixed picture, and that picture decoded
    back from its latent."""
    import torch

    latent = measured_latent(MEASURE_SEEDS[0], latent_side)
    picture = measured_picture(latent_side * LATENT_DOWNSCALE)
    scaling, shift = vae.config.scaling_factor, vae.config.shift_factor
    with torch.no_grad():
        decoded = vae.decode(torch.from_numpy(latent) / scaling + shift, return_dict=False)[0]
        (posterior,) = vae.encode(torch.from_numpy(picture), return_dict=False)
        encoded = (posterior.mean - shift) * scaling
        round_trip = vae.decode(encoded / scaling + shift, return_dict=False)[0]
    return {
        "decoder_latent": latent,
        "decoder_image": decoded.numpy(),
        "encoder_picture": picture,
        "encoder_latent": encoded.numpy(),
        "round_trip_image": round_trip.numpy(),
    }


def measure_denoiser_build(build_dir: str, reference: dict[str, np.ndarray], side: int) -> dict[str, float]:
    """Runs a build's text encoder and denoiser on the reference's inputs and returns each one's largest relative difference."""
    import onnxruntime as ort

    text_session = ort.InferenceSession(
        f"{build_dir}/{TEXT_ENCODER_FILE_NAME}", providers=["CPUExecutionProvider"]
    )
    denoiser_session = ort.InferenceSession(f"{build_dir}/{DENOISER_FILE_NAME}", providers=["CPUExecutionProvider"])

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
        "denoiserMaxRelativeDifference": max(denoiser_differences),
        "textEncoderMaxRelativeDifference": max(text_differences),
    }


def measure_vae_build(build_dir: str, reference: dict[str, np.ndarray]) -> dict[str, float]:
    """Runs a build's decoder and encoder on the reference's latent and picture, and the picture's round trip through
    both, returning each one's relative difference."""
    import onnxruntime as ort

    decoder_session = ort.InferenceSession(f"{build_dir}/{DECODER_FILE_NAME}", providers=["CPUExecutionProvider"])
    encoder_session = ort.InferenceSession(f"{build_dir}/{ENCODER_FILE_NAME}", providers=["CPUExecutionProvider"])
    decoded = decoder_session.run(None, {LATENT: reference["decoder_latent"]})[0]
    encoded = encoder_session.run(None, {IMAGE: reference["encoder_picture"]})[0]
    round_trip = decoder_session.run(None, {LATENT: encoded})[0]
    return {
        "decoderMaxRelativeDifference": relative_difference(decoded, reference["decoder_image"]),
        "encoderMaxRelativeDifference": relative_difference(encoded, reference["encoder_latent"]),
        "encoderRoundTripMaxRelativeDifference": relative_difference(round_trip, reference["round_trip_image"]),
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

    vae = commands.add_parser("vae-reference", help="Decoded image, encoded latent and round trip from PyTorch")
    vae.add_argument("--checkpoint", required=True)
    vae.add_argument("--config", required=True)
    vae.add_argument("--out", required=True)

    build = commands.add_parser("build", help="Measure one build's text encoder and denoiser")
    build.add_argument("--build-dir", required=True)
    build.add_argument("--reference", required=True)

    vae_build = commands.add_parser("vae-build", help="Measure one build's decoder and encoder")
    vae_build.add_argument("--build-dir", required=True)
    vae_build.add_argument("--reference", required=True)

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
    elif arguments.command == "vae-reference":
        from exportDecoder import load_vae

        vae = load_vae(arguments.checkpoint, arguments.config)
        np.savez(arguments.out, **reference_vae(vae, MEASURE_LATENT_SIDE))
    elif arguments.command == "build":
        reference = dict(np.load(arguments.reference))
        print(json.dumps(measure_denoiser_build(arguments.build_dir, reference, MEASURE_LATENT_SIDE)))
    else:
        reference = dict(np.load(arguments.reference))
        print(json.dumps(measure_vae_build(arguments.build_dir, reference)))


if __name__ == "__main__":
    main()
