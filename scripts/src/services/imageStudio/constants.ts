import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import { HOSTED_OBJECT_MAX_BYTES } from "#src/services/hostedAssets/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { IMAGE_STUDIO_REPOSITORY } from "@esposter/db-schema";
import { CACHE_ROOT } from "@esposter/shared-node/cache";
import { join } from "node:path";

// Where the converter keeps what a machine can fetch again: the model's snapshot, one conversion's work and its builds
const IMAGE_STUDIO_CACHE_DIRECTORY: string = join(CACHE_ROOT, "image-studio");
export const NETA_LUMINA_SNAPSHOT_DIRECTORY: string = join(IMAGE_STUDIO_CACHE_DIRECTORY, "neta-lumina");
export const BUILDS_DIRECTORY: string = join(IMAGE_STUDIO_CACHE_DIRECTORY, "builds");
// The fp32 graphs one conversion exports into one folder, so the measuring step runs all three from it
const WORK_DIRECTORY: string = join(IMAGE_STUDIO_CACHE_DIRECTORY, "work");
export const FP32_DIRECTORY: string = join(WORK_DIRECTORY, "fp32");
export const MEASURE_DIRECTORY: string = join(WORK_DIRECTORY, "measure");
// The PyTorch reference, built one component at a time: the text encoder's embeddings, the denoiser's velocities on
// Them, and the autoencoder's decoded image, encoded latent and round trip. Each measurement reads the part its
// Graphs cover
export const TEXT_REFERENCE_PATH: string = join(MEASURE_DIRECTORY, "text-reference.npz");
export const DENOISER_REFERENCE_PATH: string = join(MEASURE_DIRECTORY, "denoiser-reference.npz");
export const VAE_REFERENCE_PATH: string = join(MEASURE_DIRECTORY, "vae-reference.npz");
// The snapshot's files, relative to its folder, each the converter reads
export const UNET_RELATIVE_PATH = join("unet", "neta-lumina-v1.0.safetensors");
export const TEXT_ENCODER_RELATIVE_PATH = join("text_encoder", "gemma_2_2b_fp16.safetensors");
export const TEXT_ENCODER_CONFIG_RELATIVE_PATH = join("text_encoder", "config.json");
export const TOKENIZER_RELATIVE_PATH = join("tokenizer", "tokenizer.json");
export const VAE_RELATIVE_PATH = join("vae", "ae.safetensors");
export const VAE_CONFIG_RELATIVE_PATH = join("vae", "config.json");
// Every file the snapshot must hold for a conversion to read it, each checked before any weight is read
export const SNAPSHOT_REQUIRED_RELATIVE_PATHS: readonly string[] = [
  UNET_RELATIVE_PATH,
  TEXT_ENCODER_RELATIVE_PATH,
  TEXT_ENCODER_CONFIG_RELATIVE_PATH,
  TOKENIZER_RELATIVE_PATH,
  VAE_RELATIVE_PATH,
  VAE_CONFIG_RELATIVE_PATH,
];
// The tokenizer is gzipped in the build, since its JSON is larger than one hosted object may be, and the page unzips it
export const TOKENIZER_FILE_NAME = "tokenizer.json.gz";
// The folder the published files are staged in, which git ignores, so the lock is the only committed record of them
const IMAGE_STUDIO_FOLDER = "apps/web/shared/generated/hostedAssets/imageStudio";
export const IMAGE_STUDIO_PRODUCT_DIRECTORY: string = join(REPOSITORY_ROOT, IMAGE_STUDIO_FOLDER);
// The model's folder in it, which the page reads the graphs, weights and tokenizer from
export const MODEL_DIRECTORY: string = join(IMAGE_STUDIO_PRODUCT_DIRECTORY, "neta-lumina");
// The installed runtime's wasm and the names of the parts it is published as. Each name carries its index and the part
// Count, which the page reads to refuse a lock that names only some of the parts
export const ORT_WASM_SPECIFIER = "onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm";
const ORT_WASM_PART_COUNT = 2;
export const ORT_WASM_PART_NAMES: readonly string[] = Array.from(
  { length: ORT_WASM_PART_COUNT },
  (_value, index) => `ort-wasm-simd-threaded.asyncify.part${index}of${ORT_WASM_PART_COUNT}.wasm`,
);
// The Python scripts a conversion runs under uv, each a single-file script with its own dependency block
export const CONVERT_DIRECTORY: string = join(REPOSITORY_ROOT, "scripts", "src", "imageStudio", "convert");
// The licence and notice published beside the weights
export const MODEL_NOTICES_DIRECTORY: string = join(CONVERT_DIRECTORY, "modelNotices");
export const MEASURE_SCRIPT: string = "measure.py";
export const UV_COMMAND = "uv";
// The weight widths a conversion builds; the smallest one that measures under the bar below is the one publishing takes
export const BUILD_BITS: readonly number[] = [4, 8];
// The largest relative difference against the PyTorch reference that a build's calls may show and still be selected
export const MAX_RELATIVE_DIFFERENCE = 0.03;
// The licences the snapshot's README may declare, as its front matter names them in lower case
export const PERMITTED_LICENCES: ReadonlySet<string> = new Set(["apache-2.0", "mit"]);
// The README front matter between its fences, and the licence line inside it, which the licence check reads
export const FRONT_MATTER_REGEX = /^---\r?\n(?<frontMatter>[\s\S]*?)\r?\n---/u;
export const LICENCE_REGEX = /^license:\s*(?<licence>\S+)\s*$/mu;
// The object cap every converted file must fit, the same one the hosted-assets publish refuses files over
export const CONVERT_CAP_BYTES: number = HOSTED_OBJECT_MAX_BYTES;
// The lock the image studio's hosted files are committed under, from the repository root as git names it
const IMAGE_STUDIO_LOCK_REPOSITORY_PATH = "apps/web/shared/generated/hostedAssets/imageStudioLock.json";
// The image studio's files as one files product under its one scope: the ONNX Runtime Web wasm the runtime is joined
// From, and the model's files once they are published under the same scope. They are held in one Hugging Face
// Repository for every environment, not in the buckets
export const IMAGE_STUDIO_PRODUCT: HostedAssetProduct = {
  huggingFaceRepository: IMAGE_STUDIO_REPOSITORY,
  lockRepositoryPath: IMAGE_STUDIO_LOCK_REPOSITORY_PATH,
  name: "image-studio",
  scopes: ["image-studio"],
  source: { folder: IMAGE_STUDIO_FOLDER, kind: HostedAssetSourceKind.Files, unhostedExtensions: [] },
};
