import type { Vector } from "#src/models/shared/Vector";
import type { WitnessTarget } from "genshin-world/sceneExport";
import type { Page } from "playwright";

import { readWitnessTargetsInCall } from "#src/services/genshinParity/shared/readWitnessTargetsInCall";

// The witness page's targets at the view last set, as its `renderWitnessTargets` reads them back from the renderer. The
// Page draws them at the reference's full 1920 by 1080, not the structure's width, so each float target is 33 MB, and
// One call moving all eight held the renderer for seconds, long enough for the page to be closed under it, where each
// Target alone moves its 33 MB in about a second. So each target is drawn and read in a call of its own; the families,
// The parts and the view's size come from a call drawing none, which draws nothing. Told to, of the scene's own parts
// In place of the exports', and given a direction, under the sun cast from it for this read alone
export const readWitnessTargets = async (
  page: Page,
  names: readonly WitnessTarget[],
  isScene = false,
  lightDirection?: Readonly<Vector>,
): Promise<Awaited<ReturnType<typeof readWitnessTargetsInCall>>> => {
  const { families, height, parts, width } = await readWitnessTargetsInCall(page, [], isScene, lightDirection);
  const targets: Partial<Record<WitnessTarget, Float32Array>> = {};
  for (const name of names) {
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: each target is drawn and read back
       before the next */
    const { targets: callTargets } = await readWitnessTargetsInCall(page, [name], isScene, lightDirection);
    Object.assign(targets, callTargets);
  }
  return { families, height, parts, targets, width };
};
