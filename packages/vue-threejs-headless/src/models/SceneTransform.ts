// The transform props every scene component takes. Each is optional: absent, the object keeps what it was made with.
// A Boolean prop with no default is cast to false by Vue, so a piece that makes its own object defaults isVisible to
// True and types it `false | undefined`. A host's object takes an absent isVisible as undefined, so it keeps its own
// Visibility
export interface SceneTransform {
  isVisible?: boolean | undefined;
  position?: readonly [x: number, y: number, z: number] | undefined;
  renderOrder?: number | undefined;
  rotation?: readonly [x: number, y: number, z: number] | undefined;
  scale?: readonly [x: number, y: number, z: number] | undefined;
}
