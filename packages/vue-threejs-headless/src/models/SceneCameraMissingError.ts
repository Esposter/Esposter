// A frame was drawn with no camera mounted under the canvas, so nothing was drawn
export class SceneCameraMissingError extends Error {
  constructor() {
    super("A scene drew a frame with no camera mounted");
    this.name = "SceneCameraMissingError";
  }
}
