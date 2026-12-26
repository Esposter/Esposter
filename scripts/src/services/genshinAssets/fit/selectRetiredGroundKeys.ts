import type { SelectRetiredGroundKeysOptions } from "#src/models/genshinAssets/fit/SelectRetiredGroundKeysOptions";

import { GameDataset } from "genshin-world/definitions";

// The ground a publish retires from the lock. An area it stores a piece of keeps none of its older pieces, since an
// Area once whole and now in quarters, or once in quarters and now whole, would be laid twice. The region's own
// Plateau, `ground/<region>`, goes once the publish stores a piece of the region and the lock then holds a piece of
// Every outlined surface area. An area's piece is its key or a key under it, so a split area's quarters and a joined
// Pair count. Until every area has one, the plateau stays, since a region's pieces over a missing area would leave a
// Hole where the plateau stood. A region that outlines no area is never retired, as nothing would stand in the
// Plateau's place
export const selectRetiredGroundKeys = ({
  areaIds,
  lockKeys,
  publishedKeys,
  region,
}: SelectRetiredGroundKeysOptions): string[] => {
  const plateauKey = `${GameDataset.Ground}/${region}`;
  const selectAreaKeys = (keys: readonly string[], areaId: string): string[] =>
    keys.filter((key) => key === `${plateauKey}/${areaId}` || key.startsWith(`${plateauKey}/${areaId}/`));
  const replacedKeys = areaIds
    .filter((areaId) => selectAreaKeys(publishedKeys, areaId).length > 0)
    .flatMap((areaId) => selectAreaKeys(lockKeys, areaId))
    .filter((key) => !publishedKeys.includes(key));
  const isPublishingPiece = publishedKeys.some((key) => key.startsWith(`${plateauKey}/`));
  const isEveryAreaPieced = areaIds.every(
    (areaId) => selectAreaKeys([...lockKeys, ...publishedKeys], areaId).length > 0,
  );
  const isPlateauRetired =
    lockKeys.includes(plateauKey) && isPublishingPiece && areaIds.length > 0 && isEveryAreaPieced;
  return [...(isPlateauRetired ? [plateauKey] : []), ...replacedKeys];
};
