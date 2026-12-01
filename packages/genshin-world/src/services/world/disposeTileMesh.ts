import { Mesh } from "three";

export const disposeTileMesh = (mesh: Mesh) => {
  mesh.geometry.dispose();
  for (const child of mesh.children) if (child instanceof Mesh) child.geometry.dispose();
};
