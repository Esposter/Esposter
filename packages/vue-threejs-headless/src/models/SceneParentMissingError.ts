// A piece found no canvas or group above it. It is mounted outside a host that calls useSceneCanvas.
// The host also leaves a piece with no parent when it calls a piece composable in its own setup.
export class SceneParentMissingError extends Error {
  constructor() {
    super("A scene piece has no canvas or group above it");
    this.name = "SceneParentMissingError";
  }
}
