import type { StatueStack } from "genshin-engine";
import type { WeaponIcon } from "genshin-world";

import { colourIconCells } from "#src/services/genshinAssets/fit/colourIconCells";
import { findIconPose } from "#src/services/genshinAssets/fit/findIconPose";
import { readIconGrid } from "#src/services/genshinAssets/fit/readIconGrid";
import { spreadViews } from "#src/services/genshinAssets/fit/spreadViews";
import { toPaintedMesh } from "#src/services/genshinAssets/fit/toPaintedMesh";
import { traceIconRegions } from "#src/services/genshinAssets/fit/traceIconRegions";
import {
  CATALYST_ICON_SCALES,
  CATALYST_ICON_VIEW_COUNT,
  WEAPON_ICON_CELLS,
  WEAPON_ICON_COARSE_CELLS,
  WEAPON_ICON_SCALES,
  WEAPON_ICON_TRACE_CELLS,
} from "#src/services/genshinAssets/weapons/constants";
import { Euler, Quaternion } from "three";

// A held mesh's two flat faces turned to the viewer, its length upright: it lies along its own z with its flat facing y
const FLAT_VIEWS: readonly Quaternion[] = [0, Math.PI].map((turn) =>
  new Quaternion()
    .setFromEuler(new Euler(0, turn, 0))
    .multiply(new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0))),
);
const CATALYST_VIEWS: readonly Quaternion[] = spreadViews(CATALYST_ICON_VIEW_COUNT);
// A weapon's icon as flat regions in our own colours: the outline is traced from the icon's alpha, and what fills it is
// The weapon's fitted shape, stood where the icon stands and drawn there. The icon's own colours only help find that
// Stand, and none is kept
export const fitWeaponIcon = async (
  icon: Buffer | string,
  stacks: readonly StatueStack[],
  isCatalyst: boolean,
): Promise<WeaponIcon> => {
  const [coarseIcon, fineIcon, tracedIcon] = await Promise.all(
    [WEAPON_ICON_COARSE_CELLS, WEAPON_ICON_CELLS, WEAPON_ICON_TRACE_CELLS].map((cells) => readIconGrid(icon, cells)),
  );
  if (!coarseIcon?.coveredCount || !fineIcon || !tracedIcon) return { regions: [] };
  const mesh = toPaintedMesh(stacks);
  const { pose } = findIconPose(
    mesh,
    { coarseIcon, fineIcon },
    isCatalyst
      ? { scales: CATALYST_ICON_SCALES, views: CATALYST_VIEWS }
      : { scales: WEAPON_ICON_SCALES, views: FLAT_VIEWS },
  );
  return { regions: traceIconRegions(colourIconCells(mesh, pose, tracedIcon), WEAPON_ICON_TRACE_CELLS) };
};
