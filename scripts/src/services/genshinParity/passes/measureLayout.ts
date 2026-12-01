/* oxlint-disable sequential-loops/no-await-in-loop -- One device: each reference's witness page is its own browser
   render on the GPU, and parallel renders exhaust the free memory each holds */
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ParityPassMeasure } from "#src/models/genshinParity/shared/ParityPassMeasure";
import type { Vector } from "#src/models/shared/Vector";

import { checkArrangement } from "#src/services/genshinAssets/scene/checkArrangement";
import { checkLandmarkRoots } from "#src/services/genshinAssets/scene/checkLandmarkRoots";
import { ARRANGEMENT_CROSS_RATIO_TOLERANCE, WINDRISE_REGION_FILE } from "#src/services/genshinAssets/shared/constants";
import { computeLayoutFrameMeasure } from "#src/services/genshinParity/passes/computeLayoutFrameMeasure";
import { computeProjectedGaps } from "#src/services/genshinParity/passes/computeProjectedGaps";
import { LANDMARK_ROOT_GATE_METRES, PART_GATE_METRES } from "#src/services/genshinParity/passes/constants";
import { getCurrentBuildReferenceIds } from "#src/services/genshinParity/passes/getCurrentBuildReferenceIds";
import { openComponentWitnessPage } from "#src/services/genshinParity/passes/openComponentWitnessPage";
import { readFamilyOffsets } from "#src/services/genshinParity/passes/readFamilyOffsets";
import { shift } from "#src/services/genshinParity/passes/shift";
import { solveReferenceCamera } from "#src/services/genshinParity/passes/solveReferenceCamera";
import { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import { openWitnessPage } from "#src/services/genshinParity/shared/openWitnessPage";
import { withFinalizerAsync } from "@esposter/shared";
import sharp from "sharp";

// The layout pass: each ratio its references show between parts that meet against the fitted data's, each fitted
// Family's furthest part from the exports' objects it stands for, and how far across and up the scene stands each
// Family of the witness off its laid-out place past what the game's own data explains (along the glide is its motion);
// Then at each current build's reference, each fitted part and the export it stands for carried as the scene carries
// Their family in the reference's state, at every copy of a row it repeats the family along, and projected from the
// Reference's own camera there (`solveReferenceCamera`), and the furthest apart they stand in the reference's own
// Pixels, which `computeLayoutFrameMeasure` reads. The camera is solved from the reference alone, never the scene's, so
// A change to our camera cannot move a placement's gate
export const measureLayout = async (
  component: DerivedAssetComponent,
  pageRoot?: string,
): Promise<ParityPassMeasure> => {
  const { explainedOffsets, families, ratios } = await checkArrangement(component);
  const landmarkRoots = await checkLandmarkRoots(component, WINDRISE_REGION_FILE);
  const { close, page } = await openComponentWitnessPage(component, pageRoot);
  const familyOffsets = await withFinalizerAsync(
    () => readFamilyOffsets(page),
    () => close(),
  );
  const projected: { families: { gaps: number[]; name: string }[]; referenceId: string }[] = [];
  for (const referenceId of getCurrentBuildReferenceIds(component)) {
    const { close: referenceClose, page: referencePage } = await openWitnessPage(
      referenceId,
      component,
      undefined,
      undefined,
      undefined,
      pageRoot,
    );
    const referenceFamilies = await withFinalizerAsync(
      async () => {
        const readReferenceSize = async () => {
          const referencePath = await getReferencePath(referenceId);
          return sharp(referencePath).metadata();
        };
        const [{ pose }, offsets, { height, width }] = await Promise.all([
          solveReferenceCamera(referencePage, referenceId, component),
          readFamilyOffsets(referencePage),
          readReferenceSize(),
        ]);
        return families.map(({ name, pairs, row: { count, length } }) => {
          const [x, y, z] = offsets[name] ?? [0, 0, 0];
          const shifted = Array.from({ length: count }, (_value, copy): Vector => [x, y, z + copy * length]).flatMap(
            (offset) =>
              pairs.map(({ expected, fitted }) => ({
                expected: shift(expected, offset),
                fitted: shift(fitted, offset),
              })),
          );
          return { gaps: computeProjectedGaps(pose, shifted, width, height), name };
        });
      },
      () => referenceClose(),
    );
    projected.push({ families: referenceFamilies, referenceId });
  }
  const frameMeasure = computeLayoutFrameMeasure(
    families.map(({ name }) => name),
    projected,
  );
  return {
    notes: [
      ...families.map(
        ({ mean, name, pairs }) => `${name}: ${pairs.length} fitted, ${mean.toFixed(2)} m from the exports on average`,
      ),
      ...frameMeasure.notes,
    ],
    readings: [
      ...ratios.map(({ fitted, measured, name }) => ({
        gate: ARRANGEMENT_CROSS_RATIO_TOLERANCE,
        name,
        unit: "cross-ratio",
        value: Math.abs(fitted - measured),
      })),
      ...families.map(({ largest, name }) => ({ gate: PART_GATE_METRES, name, unit: "m", value: largest })),
      ...landmarkRoots.map(({ distance, id }) => ({
        gate: LANDMARK_ROOT_GATE_METRES,
        name: `${id} root`,
        unit: "m",
        value: distance,
      })),
      ...Object.entries(familyOffsets).flatMap(([family, [x, y]]) => {
        const [explainedX, explainedY] = explainedOffsets[family] ?? [0, 0];
        return [
          { gate: PART_GATE_METRES, name: `${family} row across`, unit: "m", value: Math.abs(x - explainedX) },
          { gate: PART_GATE_METRES, name: `${family} row up`, unit: "m", value: Math.abs(y - explainedY) },
        ];
      }),
      ...frameMeasure.readings,
    ],
  };
};
