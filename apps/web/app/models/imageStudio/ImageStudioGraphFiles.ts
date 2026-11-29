import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";

// One graph of the model: its own file, and the weight files it reads by path
export interface ImageStudioGraphFiles {
  externalData: ImageStudioFile[];
  graph: ImageStudioFile;
}
