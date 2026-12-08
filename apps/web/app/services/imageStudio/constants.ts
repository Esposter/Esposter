// The scope the image studio's hosted files sit under, which its files product declares in `scripts`
export const IMAGE_STUDIO_SCOPE = "image-studio";
// What a reader is told when the worker fails to start or dies, and when the device fails a generation
export const IMAGE_WORKER_STOPPED_MESSAGE = "The image worker stopped, so reload the page and try again.";
export const GPU_STOPPED_MESSAGE =
  "Your graphics card stopped the generation, so try again with a smaller image size or fewer steps.";
// The sides of the square image a prompt makes, in pixels: standard is the default, detailed is about four times slower
export const STANDARD_IMAGE_SIZE = 512;
export const DETAILED_IMAGE_SIZE = 1024;
// The denoising steps an image takes unless the settings panel says otherwise, and the fewest and most it takes
export const DEFAULT_GENERATION_STEP_COUNT = 8;
export const MIN_GENERATION_STEP_COUNT = 1;
export const MAX_GENERATION_STEP_COUNT = 20;
// The largest seed, a 32-bit unsigned integer, since a seed is drawn from one
export const MAX_IMAGE_STUDIO_SEED = 2 ** 32 - 1;
// The connection speed a download's time is quoted at, in megabits a second, so a reader can scale it to their own
export const REFERENCE_DOWNLINK_MBPS = 100;
// How often a download's time left is read again while no bytes arrive
export const DOWNLOAD_CLOCK_INTERVAL_MS: number = Temporal.Duration.from({ seconds: 1 }).total("milliseconds");
// The folder under the scope holding the model's build as the converter writes it: each graph, the weight shards it
// Reads by bare file name, and the tokenizer
export const Z_IMAGE_TURBO_FOLDER = "z-image-turbo/";
// The model's name, as the page and a saved image's settings give it
export const MODEL_NAME = "Z-Image Turbo";
// The way to a first image, which the page shows while the model is not yet ready
export const IMAGE_STUDIO_STEPS: readonly string[] = ["Get the model", "Load it on your graphics card", "Create"];
// Prompts a visitor can start from, each put in the field to be edited
export const EXAMPLE_PROMPTS: readonly string[] = [
  "A red fox sitting in fresh snow, soft morning light",
  "A lighthouse on a cliff at dusk, oil painting",
  "A cosy isometric library lit by one lamp",
];
