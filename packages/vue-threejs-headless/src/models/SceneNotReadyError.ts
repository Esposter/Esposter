// A renderer was read before its canvas was ready, or after its scene was torn down, or a canvas never mounted
export class SceneNotReadyError extends Error {
  constructor() {
    super("A scene's renderer is not ready: its canvas is not mounted, or the scene is torn down");
    this.name = "SceneNotReadyError";
  }
}
