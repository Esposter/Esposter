// A canvas's box had no area once it was laid out: its parent is hidden or has no size, so the scene keeps its last size
export class SceneNoAreaError extends Error {
  constructor() {
    super("A scene's canvas has no area after layout, so it keeps its last size");
    this.name = "SceneNoAreaError";
  }
}
