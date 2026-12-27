import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

// A part to fit: its mesh, by its exported name, the materials the mesh's submeshes draw with in it, in their order,
// And what the game's far models tint each tile of them by, where they show it
export interface PartSource {
  farTints?: Readonly<Record<string, Vector>> | undefined;
  materials: SceneMaterial[];
  mesh: string;
  part: string;
}
