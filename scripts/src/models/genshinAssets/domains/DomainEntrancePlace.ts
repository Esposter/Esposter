import type { ScenePlace } from "#src/models/genshinAssets/world/ScenePlace";
import type { DomainEntranceLandmark } from "genshin-world";
import type { Except } from "type-fest";

// A domain entrance as its entry and point give it, before the catalogue area it is filed under is found and its places
// Are stood on the world's floors: where the entrance itself is, where a jump to it lands, and its game area, the
// Level-one area id the point stands in, 0 for none
export type DomainEntrancePlace = { arrival: ScenePlace; gameAreaId: number; stand: ScenePlace } & Except<
  DomainEntranceLandmark,
  "areaId" | "arrival" | "heightOffset" | "position" | "rotation"
>;
