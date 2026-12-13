// The transform props every scene component takes. Each is optional. A prop that is absent at mount, or withdrawn
// Later, writes nothing, so the object keeps the last value it was given, or what it was made with if it had none.
// The exception is isVisible on a piece that makes its own object: it defaults to `true`, since a Boolean prop with no
// Default is cast to false by Vue, so withdrawing it writes `true`, and it is typed `boolean | undefined`.
export interface SceneTransform {
  isVisible?: boolean | undefined;
  position?: readonly [x: number, y: number, z: number] | undefined;
  renderOrder?: number | undefined;
  rotation?: readonly [x: number, y: number, z: number] | undefined;
  scale?: readonly [x: number, y: number, z: number] | undefined;
}
