import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { SceneTreeFlag } from "#src/models/genshinAssets/scene/SceneTreeFlag";
import { findNodes } from "#src/services/genshinAssets/commands/findNodes";
import { pruneNode } from "#src/services/genshinAssets/commands/pruneNode";
import { RegionCapitalMap } from "#src/services/genshinAssets/fit/RegionCapitalMap";
import { composeSceneTree } from "#src/services/genshinAssets/scene/composeSceneTree";
import { formatSceneTree } from "#src/services/genshinAssets/scene/formatSceneTree";
import { readComponentLayout } from "#src/services/genshinAssets/shared/readComponentLayout";
import { readComponentPlacements } from "#src/services/genshinAssets/shared/readComponentPlacements";
import { ARCHITECTURE_VIEW_METRES } from "#src/services/genshinAssets/world/constants";
import { readCapitalWorldPlace } from "#src/services/genshinAssets/world/readCapitalWorldPlace";
import { selectArchitectureInView } from "#src/services/genshinAssets/world/selectArchitectureInView";
import { selectLostArchitectureInView } from "#src/services/genshinAssets/world/selectLostArchitectureInView";
import { checkIsRegionId } from "genshin-world/definitions";

// A component's scene hierarchy as the tree command prints it: its tops, or the subtrees named, kept to a block and
// Pruned to a depth, then its lost fathers and unplaced spawns and, for a capital, the architecture in its view
export const composeTreeReport = async (
  component: DerivedAssetComponent,
  block: string | undefined,
  depth: number,
  root: string | undefined,
): Promise<string> => {
  const { gameObjectDrawingMap, objects } = await readComponentLayout(component);
  const allTops = composeSceneTree(objects, gameObjectDrawingMap);
  const tops = allTops.filter(({ object }) => !block || object.block === block);
  const nodes = root ? tops.flatMap((top) => findNodes(top, root)) : tops;
  // Unplaced spawns are counted apart from the lost fathers they would otherwise be, and a capital's bar reads the
  // Architecture among the lost fathers in its view against the architecture the witness places there
  const unplacedSpawnCount = allTops.filter(({ flags }) => flags.includes(SceneTreeFlag.TopAtOrigin)).length;
  const lostFathers = allTops
    .filter(({ flags }) => flags.includes(SceneTreeFlag.LostFather) && !flags.includes(SceneTreeFlag.TopAtOrigin))
    .map(({ object }) => object);
  const lines = [
    ...nodes.map((node) => formatSceneTree(pruneNode(node, depth))),
    `unplaced spawns: ${unplacedSpawnCount} tops collapsed at the origin, dropped from the witness`,
    `lost fathers: ${lostFathers.length}`,
  ];
  if (checkIsRegionId(component) && RegionCapitalMap[component]) {
    const place = await readCapitalWorldPlace(component);
    const placements = await readComponentPlacements(component, { isCopied: true });
    lines.push(
      `architecture placed within ${ARCHITECTURE_VIEW_METRES} metres of the capital: ${selectArchitectureInView(placements, place).length}`,
      `architecture lost fathers within ${ARCHITECTURE_VIEW_METRES} metres of the capital: ${selectLostArchitectureInView(lostFathers, place).length}`,
    );
  }
  return lines.join("\n");
};
