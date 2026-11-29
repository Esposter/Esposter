# The names, shapes and measurement inputs the converter's steps share, so each step reads them from one place.
# The tensor names, the latent channels, the LoRA slot rank and the flow-matching shift are image-diffusion's, written
# by its build into the contract file below, so the converter and the package read the same numbers and names.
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

# The rank every denoiser LoRA slot is exported with (design.md, "LoRAs")
LORA_SLOT_RANK = CONTRACT["loraSlotRank"]
# The three inputs of a slot, named <slot>.<suffix>: the down matrix (rank by input), the up matrix (output by rank)
# and the scale the LoRA's strength gives
SLOT_SUFFIXES = ("down", "up", "scale")
# The denoiser layers a LoRA may target: the attention and feed-forward projections of each transformer block
LORA_SLOT_PATTERN = r"^(layers|noise_refiner|context_refiner)\.\d+\.(attention\.to_[qkv]|attention\.to_out\.0|feed_forward\.w[123])$"

# The latent the VAE encodes an image into: sixteen channels, each spatial side an eighth of the image's
LATENT_CHANNELS = CONTRACT["latentChannels"]
# The multiple diffusers pads each caption and image to before attention, which a prompt of any length is padded to
SEQ_MULTI_OF = 32
# The flow-matching schedule the sampler steps through, which Z-Image Turbo's scheduler config defines
FLOW_MATCHING_STEPS = 8
FLOW_MATCHING_SHIFT = float(CONTRACT["flowMatchingShift"])

# The fixed inputs the measurement runs both the PyTorch reference and each build on: two prompts, a seed each, and the
# schedule's steps (by index) whose denoiser call is compared
MEASURE_PROMPTS = ["a red fox in a snowy forest at dawn", "a paper lantern floating over a quiet harbour"]
MEASURE_SEEDS = [1, 2]
MEASURE_STEP_INDICES = [0, 4, 7]
# The latent side the measurement runs at, which is 256 pixels square
MEASURE_LATENT_SIDE = 32

# The file each exported graph is written as, beside its weights; the export writes them and the measuring step reads
# them
DENOISER_FILE_NAME = "denoiser.onnx"
TEXT_ENCODER_FILE_NAME = "text_encoder.onnx"
DECODER_FILE_NAME = "decoder.onnx"
# The prompt length the text encoder and the denoiser are traced at: a dynamic export needs it to be representative only
TRACE_TEXT_LENGTH = 16
