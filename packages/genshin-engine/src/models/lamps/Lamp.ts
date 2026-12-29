import type { LampCone } from "#src/models/lamps/LampCone";
import type { LampEdge } from "#src/models/lamps/LampEdge";
import type { LampKey } from "#src/models/lamps/LampKey";

// A light standing in a region beside whatever glows there: its colour, in linear light at its own strength, where it
// Stands and how far it reaches, in metres. One with a cone shines down it alone, and none of its light passes its
// Edges. `softness` is the share of it held back from a surface's own colour, `shine` how strongly it glints off one,
// And `wrap` how far past square on it still lights a face, thinner all round for it. One with hours shines by them
// Through the day, and one with distances by how far the eye stands from it, where another shines the same at every
// Hour and from anywhere. One with a falloff fades by it, over the square of the way to its reach, and another as every
// Plain lamp does (`getLampFalloff`)
export interface Lamp {
  color: readonly [red: number, green: number, blue: number];
  cone?: LampCone | undefined;
  distances?: readonly LampKey[] | undefined;
  edges?: readonly LampEdge[] | undefined;
  falloff?: readonly LampKey[] | undefined;
  hours?: readonly LampKey[] | undefined;
  position: readonly [x: number, y: number, z: number];
  reach: number;
  shine: number;
  softness: number;
  wrap: number;
}
