import type { OfferingLevel } from "#src/models/offering/OfferingLevel";
import type { OfferingLevelItem } from "#src/models/offering/OfferingLevelItem";
import type { OfferingProgress } from "#src/models/offering/OfferingProgress";

import { checkHoldsLevelItems } from "#src/services/offering/checkHoldsLevelItems";
import { setHeldCount } from "#src/services/offering/setHeldCount";

// Offers items to an offering: each item offered joins the count held of it.
// Each next level whose every item the counts now hold is reached in turn, taking each of its items off.
// The levels reached are returned in order, so the caller pays each one.
// Past the last level the items are held with no level to reach.
// A level naming no item is reached at once, so offering none starts an offering at its first level.
export const offerItems = <TLevel extends OfferingLevel>(
  progress: OfferingProgress<TLevel>,
  offeredItems: OfferingLevelItem[],
): { gainedLevels: TLevel[]; progress: OfferingProgress<TLevel> } => {
  const findNextLevel = (level: number): TLevel | undefined =>
    progress.levels.find((offeringLevel) => offeringLevel.level === level + 1);
  let heldCounts: Readonly<Record<string, number>> = offeredItems.reduce(
    (counts, { itemCount, itemId }) => setHeldCount(counts, itemId, (counts[itemId] ?? 0) + itemCount),
    progress.heldCounts,
  );
  let level = progress.level;
  const gainedLevels: TLevel[] = [];
  let nextLevel = findNextLevel(level);
  while (nextLevel && checkHoldsLevelItems(heldCounts, nextLevel.items)) {
    for (const { itemCount, itemId } of nextLevel.items)
      heldCounts = setHeldCount(heldCounts, itemId, (heldCounts[itemId] ?? 0) - itemCount);
    level = nextLevel.level;
    gainedLevels.push(nextLevel);
    nextLevel = findNextLevel(level);
  }
  return { gainedLevels, progress: { ...progress, heldCounts, level } };
};
