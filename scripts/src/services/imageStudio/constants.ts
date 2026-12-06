import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import { HOSTED_OBJECT_MAX_BYTES } from "#src/services/hostedAssets/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { StorageBucket } from "@esposter/db-schema";
import { CACHE_ROOT } from "@esposter/shared-node/cache";
import { join } from "node:path";

// Where the converter keeps what a machine can fetch again: the model's snapshot, one conversion's work and its builds
export const IMAGE_STUDIO_CACHE_DIRECTORY: string = join(CACHE_ROOT, "image-studio");
export const Z_IMAGE_TURBO_SNAPSHOT_DIRECTORY: string = join(IMAGE_STUDIO_CACHE_DIRECTORY, "z-image-turbo");
export const BUILDS_DIRECTORY: string = join(IMAGE_STUDIO_CACHE_DIRECTORY, "builds");
// The fp32 graphs one conversion exports, and the PyTorch reference it measures the builds against
const WORK_DIRECTORY: string = join(IMAGE_STUDIO_CACHE_DIRECTORY, "work");
export const DENOISER_DIRECTORY: string = join(WORK_DIRECTORY, "denoiser");
export const TEXT_ENCODER_DIRECTORY: string = join(WORK_DIRECTORY, "text-encoder");
export const DECODER_DIRECTORY: string = join(WORK_DIRECTORY, "decoder");
export const MEASURE_DIRECTORY: string = join(WORK_DIRECTORY, "measure");
export const TEXT_REFERENCE_PATH: string = join(MEASURE_DIRECTORY, "text-reference.npz");
export const REFERENCE_PATH: string = join(MEASURE_DIRECTORY, "reference.npz");
// The folder the published files are staged in, which git ignores, so the lock is the only committed record of them
const IMAGE_STUDIO_FOLDER = "apps/web/shared/generated/hostedAssets/imageStudio";
export const IMAGE_STUDIO_PRODUCT_DIRECTORY: string = join(REPOSITORY_ROOT, IMAGE_STUDIO_FOLDER);
// The model's folder in it, which the page reads the graphs, weights and tokenizer from
export const MODEL_DIRECTORY: string = join(IMAGE_STUDIO_PRODUCT_DIRECTORY, "z-image-turbo");
// The installed runtime's wasm and the names of the parts it is published as, which the page's list matches
export const ORT_WASM_SPECIFIER = "onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm";
export const ORT_WASM_PART_NAMES: readonly string[] = [
  "ort-wasm-simd-threaded.asyncify.part0.wasm",
  "ort-wasm-simd-threaded.asyncify.part1.wasm",
];
// The Python scripts a conversion runs under uv, each a single-file script with its own dependency block
export const CONVERT_DIRECTORY: string = join(REPOSITORY_ROOT, "scripts", "src", "imageStudio", "convert");
// The licence and notice published beside the weights
export const MODEL_NOTICES_DIRECTORY: string = join(CONVERT_DIRECTORY, "modelNotices");
export const MEASURE_SCRIPT: string = "measure.py";
export const QUANTIZE_SCRIPT: string = "quantize.py";
export const UV_COMMAND = "uv";
// The weight widths a conversion builds; the smallest one that measures under the bar below is the one publishing takes
export const BUILD_BITS: readonly number[] = [4, 8];
// The largest relative difference against the PyTorch reference that a build's calls may show and still be selected
export const MAX_RELATIVE_DIFFERENCE = 0.03;
// The licences a converted component may carry, as the snapshot's README front matter names them in lower case
export const PERMITTED_LICENCES: ReadonlySet<string> = new Set(["apache-2.0", "mit"]);
// The README front matter between its fences, and the licence line inside it, which the licence check reads
export const FRONT_MATTER_REGEX = /^---\r?\n(?<frontMatter>[\s\S]*?)\r?\n---/u;
export const LICENCE_REGEX = /^license:\s*(?<licence>\S+)\s*$/mu;
// Each component's own folder in the snapshot, which must hold its config for the conversion to read it
export const SNAPSHOT_COMPONENT_DIRECTORIES: readonly string[] = ["text_encoder", "transformer", "vae"];
// The object cap every converted file must fit, the same one the hosted-assets publish refuses files over
export const CONVERT_CAP_BYTES: number = HOSTED_OBJECT_MAX_BYTES;
// The module the web app imports its LoRA slots from, which a build's denoiser graph writes
export const IMAGE_STUDIO_LORA_SLOTS_PATH: string = join(
  REPOSITORY_ROOT,
  "apps",
  "web",
  "app",
  "services",
  "imageStudio",
  "imageStudioLoraSlots.ts",
);
// The lock the image studio's hosted files are committed under, from the repository root as git names it
export const IMAGE_STUDIO_LOCK_REPOSITORY_PATH = "apps/web/shared/generated/hostedAssets/imageStudioLock.json";
// The image studio's files as one files product under its one scope: the ONNX Runtime Web wasm the runtime is joined
// From, and the model's files once they are published under the same scope
export const IMAGE_STUDIO_PRODUCT: HostedAssetProduct = {
  bucket: StorageBucket.PublicHostedAssets,
  lockRepositoryPath: IMAGE_STUDIO_LOCK_REPOSITORY_PATH,
  name: "image-studio",
  scopes: ["image-studio"],
  source: { folder: IMAGE_STUDIO_FOLDER, kind: HostedAssetSourceKind.Files, unhostedExtensions: [] },
};
