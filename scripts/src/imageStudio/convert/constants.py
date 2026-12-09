# The names, shapes and measurement inputs the converter's steps share, so each step reads them from one place.
# The tensor names, the latent channels and the linear_quadratic schedule are image-diffusion's, written by its build into
# the contract file below, so the converter and the package read the same numbers and names.
import json
from pathlib import Path

CONTRACT_PATH = (
    Path(__file__).resolve().parents[4]
    / "packages"
    / "image-diffusion"
    / "src"
    / "generated"
    / "contract"
    / "contract.json"
)
CONTRACT = json.loads(CONTRACT_PATH.read_text(encoding="utf-8"))
INPUT_IDS = CONTRACT["tensorNames"]["InputIds"]
ATTENTION_MASK = CONTRACT["tensorNames"]["AttentionMask"]
PROMPT_EMBEDS = CONTRACT["tensorNames"]["PromptEmbeds"]
LATENT = CONTRACT["tensorNames"]["Latent"]
TIMESTEP = CONTRACT["tensorNames"]["Timestep"]
VELOCITY = CONTRACT["tensorNames"]["Velocity"]
IMAGE = CONTRACT["tensorNames"]["Image"]

# The latent the VAE encodes an image into: sixteen channels, each spatial side an eighth of the image's
LATENT_CHANNELS = CONTRACT["latentChannels"]
# The autoencoder's spatial downscale, so a picture is this many times its latent on each side
LATENT_DOWNSCALE = CONTRACT["latentDownscale"]
# The noise levels of the sampler's linear_quadratic schedule at the measurement's step count, from one down to zero
LINEAR_QUADRATIC_SIGMAS: list[float] = CONTRACT["linearQuadraticSigmas"]

# The fixed inputs the measurement runs both the PyTorch reference and each build on: two prompts, a seed each, and the
# schedule's steps (by index into the sigmas above) whose denoiser call is compared
MEASURE_PROMPTS = [
    "1girl, long hair, beautiful detailed eyes, sitting under cherry blossom tree",
    "1boy, short hair, school uniform, holding an umbrella, rainy street",
]
MEASURE_SEEDS = [1, 2]
MEASURE_STEP_INDICES = [0, 5, 10, 15, 19]
# The latent side the measurement runs at, which is 256 pixels square
MEASURE_LATENT_SIDE = 32
# The picture the encoder is measured on is drawn from its own seed, so its noise is the same on every run
MEASURE_PICTURE_SEED = 3

# The file each exported graph is written as, beside its weights; the export writes them and the measuring step reads
# them
DENOISER_FILE_NAME = "denoiser.onnx"
TEXT_ENCODER_FILE_NAME = "text_encoder.onnx"
DECODER_FILE_NAME = "decoder.onnx"
ENCODER_FILE_NAME = "encoder.onnx"
# The prompt length the text encoder and the denoiser are traced at: a dynamic export needs it to be representative only
TRACE_TEXT_LENGTH = 16
