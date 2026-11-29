// The shift Z-Image Turbo's scheduler config applies to its linear sigmas, which it never changes per image
export const FLOW_MATCHING_SHIFT = 3;
// The latent the VAE encodes an image into: sixteen channels, each spatial side an eighth of the image's
export const LATENT_CHANNELS = 16;
export const LATENT_DOWNSCALE = 8;
// The rank every denoiser LoRA slot is exported with, the rank anima-webgpu settled on for its slots
export const LORA_SLOT_RANK = 48;
// The largest rank one LoRA layer may carry. Combining a layer costs the cube of its rank, so a layer over it
// Is refused rather than combined
export const LORA_MAX_RANK = 128;
// The unsigned little-endian length, in bytes, of a safetensors file's JSON header, which precedes the tensors
export const SAFETENSORS_HEADER_LENGTH_BYTES = 8;
// A PNG's signature is eight bytes and its IHDR chunk is twenty-five, so the chunk after it starts at byte thirty-three
export const PNG_IHDR_END = 33;
export const PNG_IHDR_TYPE_OFFSET = 12;
// A chunk's length, type and CRC take twelve bytes beside its data
export const PNG_CHUNK_OVERHEAD_BYTES = 12;
// A PNG keyword is one to seventy-nine Latin-1 characters, one byte each
// oxlint-disable-next-line typescript/no-inferrable-types -- isolatedDeclarations demands this annotation
export const PNG_KEYWORD_REGEX: RegExp = /^[\u0020-\u00FF]{1,79}$/u;
// The CRC-32 polynomial PNG chunks end with, in its reflected form
export const PNG_CRC_POLYNOMIAL = 0xedb88320;
// The Jacobi sweeps a singular value decomposition runs at most, and the rotation size it treats as converged
export const SVD_MAX_SWEEPS = 30;
export const SVD_TOLERANCE = 1e-12;
// The prefixes a LoRA key names its slot with: kohya's underscored module name, and the diffusion_model form
export const KOHYA_LORA_PREFIX = "lora_unet_";
export const DIFFUSION_MODEL_LORA_PREFIX = "diffusion_model.";
