/* oxlint-disable sequential-loops/no-await-in-loop -- One device: the one page holds one view at a time, so each view
   is drawn and shot before the next is set, and the shot belongs to the view just set */
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { Vector } from "#src/models/shared/Vector";

import { SHOTS_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { readWitnessFamilies } from "#src/services/genshinParity/shared/readWitnessFamilies";
import { setPageWitnessView } from "#src/services/genshinParity/shared/setPageWitnessView";
import { toPageCamera } from "#src/services/genshinParity/shared/toPageCamera";
import { writeSideBySide } from "#src/services/genshinParity/shared/writeSideBySide";
import { withFinalizerAsync } from "@esposter/shared";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

// A scene seen from any camera, ours beside the exports it stands for: its own parts on the left and the witness's in
// Their place on the right, under one camera, light and frame, so a stand-in is judged where no reference looks, such
// As a stretch the camera glides through. The camera's eye is in three's axes, its heading, pitch and vertical field of
// View in degrees. The props hand the scene the state it is viewed in: one whose rows stand at their own places (the
// Login at its door), since the witness lays them out unscrolled
export const viewScene = async ({
  camera: [x, y, z, yaw, pitch, fov],
  familyOffsets,
  familyScales,
  height,
  isAlone = false,
  props,
  screen,
  width,
  witness,
}: {
  camera: readonly [number, number, number, number, number, number];
  // How far each family stands off its laid-out place, in metres in three's axes, to try a row's phase
  familyOffsets?: Record<string, Vector> | undefined;
  // How many times each family's parts are drawn about their own places, to try a part's scale against a reference
  familyScales?: Record<string, number> | undefined;
  height: number;
  // Whether the scene draws without its fog, clouds and cloud sea, for a layout read from far off
  isAlone?: boolean | undefined;
  props: Record<string, unknown>;
  screen: string;
  width: number;
  witness: DerivedAssetComponent;
}): Promise<string> => {
  await mkdir(SHOTS_DIRECTORY, { recursive: true });
  const { close, page } = await openParityPage({ height, props, screen, width, witness });
  const path = join(SHOTS_DIRECTORY, `${screen}.view@${[x, y, z, yaw, pitch, fov].join(",")}.png`);
  await withFinalizerAsync(
    async () => {
      const families = await readWitnessFamilies(page);
      const pose = toPageCamera([x, y, z, yaw, pitch, fov]);
      const shots: Buffer[] = [];
      for (const viewFamilies of [[], families]) {
        await setPageWitnessView(page, { camera: pose, families: viewFamilies, familyOffsets, familyScales, isAlone });
        shots.push(await page.screenshot());
      }
      const [ours, exported] = shots;
      if (!ours || !exported) return;
      const { height: shotHeight, width: shotWidth } = await sharp(ours).metadata();
      await writeSideBySide([ours, exported], { height: shotHeight, width: shotWidth }, path);
    },
    () => close(),
  );
  console.log(path);
  return path;
};
