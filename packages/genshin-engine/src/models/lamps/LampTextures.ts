import type { LampCells } from "#src/models/lamps/LampCells";
import type { DataTexture } from "three";

// The textures every material reads a list of lamps from, with where their cubes stand: the cubes' own list, the
// Falloffs and the lamps themselves
export interface LampTextures extends Pick<LampCells, "counts" | "origin"> {
  cells: DataTexture;
  falloffs: DataTexture;
  lamps: DataTexture;
}
