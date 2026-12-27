import type { GroundCutRun, GroundCuts } from "genshin-engine";

import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";

const DEPTH_DECIMALS = 1;
// The cuts that lower a ground to a clearance beneath each floor it stands above, as runs of neighbouring nodes. A
// Floor the ground already lies that far under cuts nothing
export const toGroundCuts = (
  rowFloorsMap: ReadonlyMap<number, ReadonlyMap<number, number>>,
  getGroundHeight: (x: number, z: number) => number,
  { clearance, spacing }: { clearance: number; spacing: number },
): GroundCuts => {
  const runs: GroundCutRun[] = [];
  for (const [row, floors] of [...rowFloorsMap].toSorted(([firstRow], [secondRow]) => firstRow - secondRow)) {
    let run: GroundCutRun | undefined;
    for (const [column, floor] of [...floors].toSorted(([first], [second]) => first - second)) {
      const depth = roundFitted(getGroundHeight(column * spacing, row * spacing) - floor + clearance, DEPTH_DECIMALS);
      if (depth <= 0) continue;
      if (run && run.column + run.depths.length === column) run.depths.push(depth);
      else runs.push((run = { column, depths: [depth], row }));
    }
  }
  return { runs, spacing };
};
