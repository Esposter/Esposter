import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";

// Every file the three sessions and the tokenizer are created from
export interface ImageStudioSessionFiles {
  decoder: ImageStudioGraphFiles;
  denoiser: ImageStudioGraphFiles;
  textEncoder: ImageStudioGraphFiles;
  tokenizer: ImageStudioFile;
}
