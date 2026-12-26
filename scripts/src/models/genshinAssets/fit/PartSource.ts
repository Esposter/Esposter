import type { SceneMaterial } from "genshin-engine";

// A part to fit: its mesh, by its exported name, and the materials the mesh's submeshes draw with in it, in their order
export interface PartSource {
  materials: SceneMaterial[];
  mesh: string;
  part: string;
}
