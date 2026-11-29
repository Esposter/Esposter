# The names, shapes and measurement inputs the converter's steps share, so each step reads them from one place.
# The tensor names are the contract image-diffusion's SessionTensor reads and writes.
INPUT_IDS = "input_ids"
ATTENTION_MASK = "attention_mask"
PROMPT_EMBEDS = "prompt_embeds"
LATENT = "latent"
TIMESTEP = "timestep"
VELOCITY = "velocity"
IMAGE = "image"

# The rank every denoiser LoRA slot is exported with (design.md, "LoRAs")
LORA_SLOT_RANK = 48
# The three inputs of a slot, named <slot>.<suffix>: the down matrix (rank by input), the up matrix (output by rank)
# and the scale the LoRA's strength gives
SLOT_SUFFIXES = ("down", "up", "scale")
# The denoiser layers a LoRA may target: the attention and feed-forward projections of each transformer block
LORA_SLOT_PATTERN = r"^(layers|noise_refiner|context_refiner)\.\d+\.(attention\.to_[qkv]|attention\.to_out\.0|feed_forward\.w[123])$"

# The latent the VAE encodes an image into: sixteen channels, each spatial side an eighth of the image's
LATENT_CHANNELS = 16
# The multiple diffusers pads each caption and image to before attention, which a prompt of any length is padded to
SEQ_MULTI_OF = 32
# The flow-matching schedule the sampler steps through, which Z-Image Turbo's scheduler config defines
FLOW_MATCHING_STEPS = 8
FLOW_MATCHING_SHIFT = 3.0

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
