import type { SceneMaterial } from "genshin-engine";

// A built mesh to fit, by its exported name, with the materials its submeshes draw with, in their order
export interface LoftSource {
  materials: SceneMaterial[];
  mesh: string;
}
