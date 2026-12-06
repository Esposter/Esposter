import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";

import { readOrtWasmBinary } from "#src/services/imageStudio/worker/readOrtWasmBinary";
import glueUrl from "onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url";
import { env } from "onnxruntime-web/webgpu";

// Sets the runtime the sessions are created on, before the first of them. Its wasm is the hosted parts joined, since
// The bundle no longer emits the binary, and its glue is the same-origin module the bundler emits for it
export const configureOrtRuntime = async (wasmParts: ImageStudioFile[]): Promise<void> => {
  env.wasm.wasmBinary = await readOrtWasmBinary(wasmParts);
  env.wasm.wasmPaths = { mjs: glueUrl };
};
