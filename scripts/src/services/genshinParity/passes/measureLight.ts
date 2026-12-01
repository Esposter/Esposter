/* oxlint-disable sequential-loops/no-await-in-loop -- One device: each reference's stone and shadow reads are taken
   from its own browser render on the GPU, and parallel renders exhaust the free memory each holds */
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ParityPassMeasure } from "#src/models/genshinParity/shared/ParityPassMeasure";
import type { StoneLight } from "genshin-engine";

import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { COLOUR_GATE, FRAME_GATE_PIXELS } from "#src/services/genshinParity/passes/constants";
import { getCurrentBuildReferenceIds } from "#src/services/genshinParity/passes/getCurrentBuildReferenceIds";
import { measureGlow } from "#src/services/genshinParity/passes/measureGlow";
import { mergeParityPassMeasures } from "#src/services/genshinParity/passes/mergeParityPassMeasures";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { computeStoneColourDistance } from "#src/services/genshinParity/witness/computeStoneColourDistance";
import { STONE_LIGHT_KEY } from "#src/services/genshinParity/witness/constants";
import { readReferenceStoneSamples } from "#src/services/genshinParity/witness/readReferenceStoneSamples";
import { solveReferenceShadows } from "#src/services/genshinParity/witness/solveReferenceShadows";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The light pass: at each current build's reference's camera, the stone light written for its hour cast over the
// Exports' stone and shown through the white balance and the tone curve, against the reference's stone, bin by bin
// (`computeStoneColourDistance`). It is gated where two colours side by side are just told apart, or at what the same
// Light reads against our own render of the exports under it, whichever is wider, since the light's model leaves out
// What the render draws beside it (the normal maps, the highlight) and no light read through it comes nearer than that.
// Then the sun's direction, by where the exports' shadows cast from it fall on the flat receivers against the
// Reference's shadows' edges (`solveReferenceShadows`), gated in the reference's pixels as any place on the frame is; a
// Reference showing no shadow's edge on a receiver reads none. The glow the materials add over their lit colour is lit
// Too, so the same pass reads it against the game's frame (`measureGlow`)
export const measureLight = async (component: DerivedAssetComponent, pageRoot?: string): Promise<ParityPassMeasure> => {
  const lights = await readPublishedGameData<Record<string, StoneLight>>(STONE_LIGHT_KEY);
  const measures: ParityPassMeasure[] = [];
  for (const referenceId of getCurrentBuildReferenceIds(component)) {
    const timeOfDay = ParityReferenceMap[referenceId]?.props?.timeOfDay;
    const light = typeof timeOfDay === "string" ? lights[timeOfDay] : undefined;
    if (!light) throw new InvalidOperationError(Operation.Read, STONE_LIGHT_KEY, `no light for ${referenceId}`);
    const reference = await readReferenceStoneSamples(referenceId, component, { pageRoot });
    const self = await readReferenceStoneSamples(referenceId, component, { isSelf: true, pageRoot });
    const { distance, heights } = computeStoneColourDistance(reference.samples, light, reference.whiteBalance);
    const floor = computeStoneColourDistance(self.samples, light, self.whiteBalance).distance;
    const shadows = await solveReferenceShadows(referenceId, component, { isSolved: false, pageRoot });
    measures.push({
      notes: [
        `${referenceId} shadows: ${shadows.edgeCount} edge pixels on its flat receivers, the scene's beside them: ${shadows.imagePath}`,
        `${referenceId} stone colour by height, up to each top: ${heights.map(({ count, distance: heightDistance, top }) => `${top} m ${heightDistance.toFixed(1)} over ${count}`).join(", ")}; our render under the same light reads ${floor.toFixed(1)}`,
      ],
      readings: [
        { gate: Math.max(COLOUR_GATE, floor), name: `${referenceId} stone colour`, unit: "ΔE", value: distance },
        ...(shadows.edgeCount > 0
          ? [{ gate: FRAME_GATE_PIXELS, name: `${referenceId} shadow edges`, unit: "px", value: shadows.distance }]
          : []),
      ],
    });
  }
  const glow = await measureGlow(component, pageRoot);
  return mergeParityPassMeasures([...measures, glow]);
};
