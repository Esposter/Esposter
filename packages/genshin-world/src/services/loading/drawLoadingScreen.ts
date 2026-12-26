import type { LoadingScreen } from "#src/models/loading/LoadingScreen";
import type { LoadingScreens } from "#src/models/loading/LoadingScreens";

import { drawWeightedValue } from "#src/services/shared/drawWeightedValue";

// The loading screen of a jump into an area: its emblem, and one of its tips drawn by their weights from a random
// Number in [0, 1). None for an area the game's tables give no screen
export const drawLoadingScreen = (
  { areaIdScreenMap, emblemLayersMap, tipIdTipMap }: LoadingScreens,
  tipText: Readonly<Record<string, string>>,
  areaId: string,
  random: () => number,
): LoadingScreen | undefined => {
  const screen = areaIdScreenMap[areaId];
  if (!screen) return undefined;
  const { descriptionTextId, titleTextId } = drawWeightedValue(
    screen.tipIds.flatMap((tipId) => {
      const tip = tipIdTipMap[tipId];
      return tip ? [{ value: tip, weight: tip.weight }] : [];
    }),
    random,
  );
  return {
    description: tipText[descriptionTextId] ?? "",
    emblemLayers: emblemLayersMap[screen.emblem] ?? [],
    title: tipText[titleTextId] ?? "",
  };
};
