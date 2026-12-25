import type { Loft } from "genshin-engine";
import type { Except } from "type-fest";

// A piece of a mesh as the loft lying nearest its surface: how far apart the two lie on average, in metres, and the
// Share of their points past the piece's tolerance
export interface FittedLoft {
  distance: number;
  loft: Except<Loft, "color" | "glow" | "upColor">;
  missShare: number;
}
