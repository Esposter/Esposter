import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";
import type { Interactable } from "#src/models/interaction/Interactable";

import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";

// Each fishing point offered as a row to cast from, named by the game's fishing text, while fishing is open
export const computeFishingInteractables = ({
  fishingPoints,
  gameText,
  isFishingOpen,
}: {
  fishingPoints: FishingPointPlace[];
  gameText: Readonly<Record<string, string>>;
  isFishingOpen: boolean;
}): Interactable[] =>
  isFishingOpen
    ? fishingPoints.map(({ id, position }) => ({
        id,
        kind: InteractionKind.Use,
        name: gameText[GameTextKey.Fishing] ?? "",
        position,
      }))
    : [];
