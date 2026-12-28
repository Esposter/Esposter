import type { RegionSkySettings } from "#src/models/world/RegionSkySettings";

import { MathUtils } from "three";

// A region's sky settings part way to another's by an amount from none to all, written into the settings given, which
// May be either of the two
export const blendRegionSkySettings = (
  from: Readonly<RegionSkySettings>,
  to: Readonly<RegionSkySettings>,
  amount: number,
  settings: RegionSkySettings,
): void => {
  settings.cloudBankCover = MathUtils.lerp(from.cloudBankCover, to.cloudBankCover, amount);
  settings.cloudCoverage = MathUtils.lerp(from.cloudCoverage, to.cloudCoverage, amount);
  settings.cloudOpacity = MathUtils.lerp(from.cloudOpacity, to.cloudOpacity, amount);
  settings.cloudShadowCover = MathUtils.lerp(from.cloudShadowCover, to.cloudShadowCover, amount);
  settings.fogBaseHeight = MathUtils.lerp(from.fogBaseHeight, to.fogBaseHeight, amount);
  settings.fogDensity = MathUtils.lerp(from.fogDensity, to.fogDensity, amount);
  settings.fogHeightFalloff = MathUtils.lerp(from.fogHeightFalloff, to.fogHeightFalloff, amount);
  settings.fogStartDistance = MathUtils.lerp(from.fogStartDistance, to.fogStartDistance, amount);
  settings.gradeStrength = MathUtils.lerp(from.gradeStrength, to.gradeStrength, amount);
  settings.horizonBand = MathUtils.lerp(from.horizonBand, to.horizonBand, amount);
  settings.moonSize = MathUtils.lerp(from.moonSize, to.moonSize, amount);
};
