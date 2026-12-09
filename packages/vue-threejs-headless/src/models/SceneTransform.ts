// The transform props every scene component takes. Each is optional: absent, the object keeps what it was made with
export interface SceneTransform {
  position?: readonly [x: number, y: number, z: number] | undefined;
  renderOrder?: number | undefined;
  rotation?: readonly [x: number, y: number, z: number] | undefined;
  scale?: readonly [x: number, y: number, z: number] | undefined;
  visible?: boolean | undefined;
}
