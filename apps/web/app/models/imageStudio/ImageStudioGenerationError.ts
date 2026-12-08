// A generation that failed, its message the worker's own sentence to the reader, which the page shows as it is
export class ImageStudioGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageStudioGenerationError";
  }
}
