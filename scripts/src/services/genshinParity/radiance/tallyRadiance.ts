import type { RadianceFrames } from "#src/models/genshinParity/radiance/RadianceFrames";
import type { RadianceTally } from "#src/models/genshinParity/radiance/RadianceTally";

import { RadianceLight } from "#src/models/genshinParity/radiance/RadianceLight";
import { addRadianceTriples } from "#src/services/genshinParity/radiance/addRadianceTriples";
import { getFamilyName } from "#src/services/genshinParity/radiance/getFamilyName";
import { getRadianceTally } from "#src/services/genshinParity/radiance/getRadianceTally";
import { readBytes } from "#src/services/genshinParity/radiance/readBytes";
import { toRadianceTriple } from "#src/services/genshinParity/radiance/toRadianceTriple";
import { BYTE } from "#src/services/shared/constants";

// The share of the sun our render lets reach a pixel from which the pixel is lit, and under which it is shaded
const SUN_REACHES = 0.5;
// Sorts each scored pixel into its family and its light, and sums both frames' radiance there, so each family's
// Radiance is ours beside the reference's over the same pixels. A pixel with a saturated channel on either frame is
// Counted as clipped in its family and light, and summed nowhere
export const tallyRadiance = ({
  families,
  family,
  height,
  ours,
  reference,
  scored,
  shadow,
  width,
}: RadianceFrames): RadianceTally[] => {
  const tallies = new Map<string, RadianceTally>();
  for (let pixel = 0; pixel < width * height; pixel++) {
    if (!scored[pixel]) continue;
    const referenceBytes = readBytes(reference, pixel);
    const oursBytes = readBytes(ours, pixel);
    const familyName = getFamilyName(families, family[pixel] ?? -1);
    const light = (shadow[pixel] ?? 0) > SUN_REACHES ? RadianceLight.Lit : RadianceLight.Shaded;
    const isClipped = [...referenceBytes, ...oursBytes].includes(BYTE);
    const tallyLights = [light, RadianceLight.All];
    if (isClipped) {
      for (const tallyLight of tallyLights) getRadianceTally(tallies, familyName, tallyLight).clipped++;
      continue;
    }
    const referenceRadiance = toRadianceTriple(referenceBytes);
    const oursRadiance = toRadianceTriple(oursBytes);
    for (const tallyLight of tallyLights) {
      const tally = getRadianceTally(tallies, familyName, tallyLight);
      tally.pixels++;
      tally.reference = addRadianceTriples(tally.reference, referenceRadiance);
      tally.ours = addRadianceTriples(tally.ours, oursRadiance);
    }
  }
  return [...tallies.values()];
};
