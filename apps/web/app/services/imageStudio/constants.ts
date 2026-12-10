// The scope the image studio's hosted files sit under, which its files product declares in `scripts`
export const IMAGE_STUDIO_SCOPE = "image-studio";
// What a reader is told when the worker fails to start or dies, and when the device fails a generation
export const IMAGE_WORKER_STOPPED_MESSAGE = "The image worker stopped, so reload the page and try again.";
export const GPU_STOPPED_MESSAGE =
  "Your graphics card stopped the generation, so try again with a smaller image size or fewer steps.";
// What a reader is told when a prompt, or the negative prompt, is longer than the text encoder reads, which is refused
// Before any model runs and names which of the two it was
export const PROMPT_TOO_LONG_MESSAGE = "Your prompt is too long. Shorten it and try again.";
export const NEGATIVE_PROMPT_TOO_LONG_MESSAGE = "Your negative prompt is too long. Shorten it and try again.";
// The sides of the square image a prompt makes, in pixels: standard is the default, detailed is the larger one
export const STANDARD_IMAGE_SIZE = 512;
export const DETAILED_IMAGE_SIZE = 1024;
// The graphics memory, in gibibytes (GiB), each size's peak takes as measured on a 20 GiB card: Standard's peak is 9.4
// GiB At 512 px and Detailed's is 19.68 GiB at 1024 px, so the figures are rounded to 9 and 20
export const STANDARD_IMAGE_GRAPHICS_MEMORY_GB = 9;
export const DETAILED_IMAGE_GRAPHICS_MEMORY_GB = 20;
// The denoising steps an image takes unless the settings panel says otherwise, and the fewest and most it takes
export const DEFAULT_GENERATION_STEP_COUNT = 30;
export const MIN_GENERATION_STEP_COUNT = 1;
export const MAX_GENERATION_STEP_COUNT = 30;
// The largest seed, a 32-bit unsigned integer, since a seed is drawn from one
export const MAX_IMAGE_STUDIO_SEED = 2 ** 32 - 1;
// The longest negative prompt a reader may write, in characters. It is not the real bound: emoji and rare-script text
// Can pass the text encoder's token limit within it, so the pipeline's refusal, not this cap, bounds what the
// Encoder reads
export const MAX_NEGATIVE_PROMPT_LENGTH = 500;
// The scales the guidance may be set between around its default
export const MIN_GUIDANCE_SCALE = 1;
export const MAX_GUIDANCE_SCALE = 10;
// The connection speed a download's time is quoted at, in megabits a second, so a reader can scale it to their own
export const REFERENCE_DOWNLINK_MBPS = 100;
// How often a download's time left is read again while no bytes arrive
export const DOWNLOAD_CLOCK_INTERVAL_MS: number = Temporal.Duration.from({ seconds: 1 }).total("milliseconds");
// The folder under the scope holding the model's build as the converter writes it: each graph, the weight shards it
// Reads by bare file name, and the tokenizer
export const NETA_LUMINA_FOLDER = "neta-lumina/";
// The model's name, as the page and a saved image's settings give it
export const MODEL_NAME = "Neta Lumina";
// The sampler the image is drawn with, as a saved image's settings name it
export const SAMPLER_NAME = "DPM-Solver++ 2M";
// The tags the image is steered away from: the reference workflow's quality tags, copied after its negative node's
// Prefix with the missing separator after "image" included, since that workflow's JSON is not in the repository
// And the marks an artist leaves on a picture, which the model drew in the corner of an image without them
export const NEGATIVE_PROMPT =
  "ai generated image.blurry, worst quality, low quality, signature, watermark, artist name, text";
// The strength a picture's image starts from, which is the noise level the picture is noised to: the steps start where
// The schedule's noise is at or under it. The default keeps most of the picture, and the lowest changes it least
export const MIN_PICTURE_STRENGTH = 0.1;
export const MAX_PICTURE_STRENGTH = 1;
export const DEFAULT_PICTURE_STRENGTH = 0.6;
// The way to a first image, which the page shows while the model is not yet ready
export const IMAGE_STUDIO_STEPS: readonly string[] = ["Get the model", "Load it on your graphics card", "Create"];
// Prompts a visitor can start from, each put in the field to be edited: anime tags, as the model was trained on them
export const EXAMPLE_PROMPTS: readonly string[] = [
  "1girl, long hair, cherry blossoms, school uniform, masterpiece, best quality",
  "1boy, short hair, rainy street, holding an umbrella, night",
  "1girl, white dress, beach, sunset, looking at viewer",
];
// The pages the setup card links to, where the Gemma terms and its Prohibited Use Policy are read in full
export const GEMMA_TERMS_URL = "https://gemma.ai/resources/terms/";
export const GEMMA_PROHIBITED_USE_POLICY_URL = "https://gemma.ai/resources/prohibited-use/";
// The most free room a browser reports, whatever the disk holds: Chrome answers every site this much so that a quota
// Identifies no device. A figure at it says only that there is at least this much, which is less than the model
export const REPORTED_ROOM_CEILING_BYTES = 10 * 2 ** 30;
