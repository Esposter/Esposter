// The shift Z-Image Turbo's scheduler config applies to its linear sigmas, which it never changes per image
export const FLOW_MATCHING_SHIFT = 3;
// The latent the VAE encodes an image into: sixteen channels, each spatial side an eighth of the image's
export const LATENT_CHANNELS = 16;
export const LATENT_DOWNSCALE = 8;
// The denoiser reads the latent in patches of two positions, so an image's sides are multiples of both
export const IMAGE_SIZE_STEP = 16;
// A PNG's signature is eight bytes and its IHDR chunk is twenty-five, so the chunk after it starts at byte thirty-three
export const PNG_IHDR_END = 33;
export const PNG_IHDR_TYPE_OFFSET = 12;
// A chunk's length, type and CRC take twelve bytes beside its data
export const PNG_CHUNK_OVERHEAD_BYTES = 12;
// A PNG keyword is one to seventy-nine Latin-1 characters, one byte each
export const PNG_KEYWORD_REGEX: RegExp = /^(?! )(?!.* $)(?!.* {2})[\u0020-\u007E\u00A1-\u00FF]{1,79}$/u;
// The CRC-32 polynomial PNG chunks end with, in its reflected form
export const PNG_CRC_POLYNOMIAL = 0xedb88320;
