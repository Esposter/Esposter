import type { ExplorationKind } from "#src/models/exploration/ExplorationKind";
import type { GroundPoint } from "genshin-engine";

// A doing the world places at a point: a chest, an Oculus, a puzzle or a camp, by the id the save records it under
export interface PlacedDoing {
  id: string;
  kind: ExplorationKind;
  position: GroundPoint;
}
