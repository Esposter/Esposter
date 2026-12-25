import type { StatueStack } from "genshin-engine";
import type { WeaponIcon } from "genshin-world";

import { colourIconCells } from "#src/services/genshinAssets/fit/colourIconCells";
import { FULL_TURN } from "#src/services/genshinAssets/fit/constants";
import { findIconPose } from "#src/services/genshinAssets/fit/findIconPose";
import { readIconGrid } from "#src/services/genshinAssets/fit/readIconGrid";
import { spreadViews } from "#src/services/genshinAssets/fit/spreadViews";
import { toPaintedMesh } from "#src/services/genshinAssets/fit/toPaintedMesh";
import { traceIconRegions } from "#src/services/genshinAssets/fit/traceIconRegions";
import {
  CATALYST_ICON_GROUP_COUNT,
  CATALYST_ICON_ROLL_COUNT,
  CATALYST_ICON_SCALES,
  CATALYST_ICON_VIEW_COUNT,
  WEAPON_ICON_CELLS,
  WEAPON_ICON_COARSE_CELLS,
  WEAPON_ICON_LEAN,
  WEAPON_ICON_SCALES,
  WEAPON_ICON_TRACE_CELLS,
  WEAPON_ICON_TURNS,
} from "#src/services/genshinAssets/weapons/constants";
import { Euler, Quaternion, Vector3 } from "three";

const TOWARD_VIEWER = new Vector3(0, 0, 1);
const UPRIGHT = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
const turnAbout = (axis: Vector3, angle: number): Quaternion => new Quaternion().setFromAxisAngle(axis, angle);
// The stands a held weapon's icon is searched from. The mesh lies along its own z with its flat facing y, so it is
// Stood upright, turned about its length to show one flat face or the other and a little to either side of it, tilted a
// Little toward the viewer or away, and laid along the lean every icon shares, one way up or the other. Each face and
// Way up is a group of its own
const HELD_TURN_GROUPS: readonly (readonly Quaternion[])[] = [0, Math.PI].flatMap((end) =>
  [0, Math.PI].map((face) =>
    WEAPON_ICON_TURNS.flatMap((twist) =>
      WEAPON_ICON_TURNS.map((tilt) =>
        turnAbout(TOWARD_VIEWER, WEAPON_ICON_LEAN + end)
          .multiply(turnAbout(new Vector3(1, 0, 0), tilt))
          .multiply(turnAbout(new Vector3(0, 1, 0), face + twist))
          .multiply(UPRIGHT),
      ),
    ),
  ),
);
// A catalyst's icon shows it from anywhere, at any roll. The views run from one pole of the sphere to the other, so
// Each group is the views of one band of it, and a book's front and back stand in groups apart
const CATALYST_TURN_GROUPS: readonly (readonly Quaternion[])[] = Array.from(
  { length: CATALYST_ICON_GROUP_COUNT },
  (_group, group) =>
    spreadViews(CATALYST_ICON_VIEW_COUNT)
      .filter((_view, index) => Math.floor((index * CATALYST_ICON_GROUP_COUNT) / CATALYST_ICON_VIEW_COUNT) === group)
      .flatMap((view) =>
        Array.from({ length: CATALYST_ICON_ROLL_COUNT }, (_roll, roll) =>
          turnAbout(TOWARD_VIEWER, (roll / CATALYST_ICON_ROLL_COUNT) * FULL_TURN).multiply(view),
        ),
      ),
);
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
      ? { scales: CATALYST_ICON_SCALES, turnGroups: CATALYST_TURN_GROUPS }
      : { scales: WEAPON_ICON_SCALES, turnGroups: HELD_TURN_GROUPS },
  );
  return { regions: traceIconRegions(colourIconCells(mesh, pose, tracedIcon), WEAPON_ICON_TRACE_CELLS) };
};
