import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";

// Every file the three sessions, the tokenizer and the runtime's wasm are created from
export interface ImageStudioSessionFiles {
  decoder: ImageStudioGraphFiles;
  denoiser: ImageStudioGraphFiles;
  textEncoder: ImageStudioGraphFiles;
  tokenizer: ImageStudioFile;
  // The parts of ONNX Runtime Web's wasm, in the order they join into it
  wasmParts: ImageStudioFile[];
}
