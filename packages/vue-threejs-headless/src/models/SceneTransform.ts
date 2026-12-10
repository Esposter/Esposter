// The transform props every scene component takes. Each is optional: absent, the object keeps what it was made with.
// A Boolean prop with no default is cast to false by Vue, so each piece defaults isVisible to true, and a piece is
// Visible unless its prop says otherwise
export interface SceneTransform {
  isVisible?: boolean | undefined;
  position?: readonly [x: number, y: number, z: number] | undefined;
  renderOrder?: number | undefined;
  rotation?: readonly [x: number, y: number, z: number] | undefined;
  scale?: readonly [x: number, y: number, z: number] | undefined;
}
