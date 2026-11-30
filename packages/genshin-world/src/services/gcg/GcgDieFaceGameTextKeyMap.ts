import type { Element } from "#src/models/shared/Element";

import { GcgDieFace } from "#src/models/gcg/GcgDieFace";
import { ElementNameGameTextKeyMap } from "#src/services/character/ElementNameGameTextKeyMap";
import { GameTextKey } from "genshin-text";

// Each face a die shows by the game's own word for it: its element's name, or Omni's
export const GcgDieFaceGameTextKeyMap = {
  ...ElementNameGameTextKeyMap,
  [GcgDieFace.Omni]: GameTextKey.ElementNameOmni,
} as const satisfies Record<Element | GcgDieFace, GameTextKey>;
