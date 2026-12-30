import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { Interactable } from "#src/models/interaction/Interactable";

import { ChestKind } from "#src/models/chest/ChestKind";
import { ChestKindNameKeyMap } from "#src/services/chest/ChestKindNameKeyMap";
import { ChestKindRewardMap } from "#src/services/chest/ChestKindRewardMap";
import { CHEST_LOCK_REACH } from "#src/services/chest/constants";
import { fileByCell } from "genshin-engine";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";

// What the character can act on at each chest's place, beneath its point: a buried chest not yet dug offers Dig, and
// Any other chest offers to open once it is rewarded or dug, named by its kind's text. An opened chest, a sealed one,
// And one locked by standing within reach of a camp or a puzzle that is not yet done, are not offered. What locks a
// Chest is filed by where it stands, so each chest reads only what is near it
export const computeChestInteractables = (
  chestPlaces: ChestPlace[],
  openedChestIds: ReadonlySet<string>,
  dugChestIds: ReadonlySet<string>,
  gameText: Readonly<Record<string, string>>,
  lockSources: readonly ChestLockSource[] = [],
): Interactable[] => {
  const getLockPoints = fileByCell(
    lockSources.flatMap(({ isDone, positions }) => (isDone ? [] : positions)),
    ({ x, z }) => ({
      maxX: x + CHEST_LOCK_REACH,
      maxZ: z + CHEST_LOCK_REACH,
      minX: x - CHEST_LOCK_REACH,
      minZ: z - CHEST_LOCK_REACH,
    }),
  );
  return chestPlaces.flatMap(({ id, kind, position }): Interactable[] => {
    if (openedChestIds.has(id)) return [];
    if (kind === ChestKind.Buried && !dugChestIds.has(id))
      return [{ id, kind: InteractionKind.Dig, name: gameText[GameTextKey.Dig] ?? "", position }];
    const nameKey = ChestKindNameKeyMap[kind];
    if (!nameKey || (!ChestKindRewardMap[kind] && !dugChestIds.has(id))) return [];
    const { x, z } = position;
    if (getLockPoints(x, z).some((point) => Math.hypot(point.x - x, point.z - z) <= CHEST_LOCK_REACH)) return [];
    return [{ id, kind: InteractionKind.Open, name: gameText[nameKey] ?? "", position }];
  });
};
