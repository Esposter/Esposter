/* oxlint-disable no-await-in-loop -- One device: each reference's witness page is its own browser render, and
   parallel renders exhaust the memory each holds */
import type { RadianceRow } from "#src/models/genshinParity/radiance/RadianceRow";
import type { RadianceTally } from "#src/models/genshinParity/radiance/RadianceTally";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { getBloomReferenceIds } from "#src/services/genshinParity/passes/getBloomReferenceIds";
import { mergeRadianceTallies } from "#src/services/genshinParity/radiance/mergeRadianceTallies";
import { readRadianceFrames } from "#src/services/genshinParity/radiance/readRadianceFrames";
import { tallyRadiance } from "#src/services/genshinParity/radiance/tallyRadiance";
import { toRadianceRows } from "#src/services/genshinParity/radiance/toRadianceRows";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";

// The family a frame's every scored pixel is tallied under as well, so one row reads the whole frame's ratio. A uniform
// Exposure error shows in that row and in no single family
const EVERY_PIXEL = "every pixel";

// The tallies of a frame with every family also summed under the whole frame's name
const withEveryPixel = (tallies: readonly RadianceTally[]): RadianceTally[] => [
  ...tallies,
  ...mergeRadianceTallies([tallies.map((tally) => ({ ...tally, family: EVERY_PIXEL }))]),
];

// The references the table cannot read, each with the reason it is named and left out: the phone's door is framed at
// 4:3, which the scene's camera does not frame
const UNREADABLE_REFERENCES = new Map([["login-door", "the phone build's 4:3 framing is not the scene camera's"]]);

// The radiance rows of every login reference whose screen draws the scene, per reference and pooled over all of them.
// Each reference left out is named with the reason it is
export const readRadianceTables = async (): Promise<{
  perReference: { referenceId: string; rows: RadianceRow[] }[];
  pooled: RadianceRow[];
  skipped: { reason: string; referenceId: string }[];
}> => {
  const perReference: { referenceId: string; rows: RadianceRow[] }[] = [];
  const skipped: { reason: string; referenceId: string }[] = [];
  const tallyLists: RadianceTally[][] = [];
  for (const referenceId of getBloomReferenceIds(Object.keys(ParityReferenceMap))) {
    const unreadableReason = UNREADABLE_REFERENCES.get(referenceId);
    if (unreadableReason) {
      skipped.push({ reason: unreadableReason, referenceId });
      continue;
    }
    const tallies = tallyRadiance(await readRadianceFrames(referenceId, DerivedAssetComponent.Login));
    tallyLists.push(tallies);
    perReference.push({ referenceId, rows: toRadianceRows(withEveryPixel(tallies)) });
  }
  return { perReference, pooled: toRadianceRows(withEveryPixel(mergeRadianceTallies(tallyLists))), skipped };
};
