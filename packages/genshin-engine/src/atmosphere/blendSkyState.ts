import type { BaseSkyState } from "#src/models/atmosphere/BaseSkyState";

import { Color, MathUtils } from "three";

// What a sky with no glow round its moon blends from or to
const NO_GLOW = new Color(0, 0, 0);
// The part of the sky a keyframe sets, part way from one to another by an amount from none to all, written into the
// State it is given, which may be either of the two, so a frame allocates nothing. A sky that sets no haze of its own
// Has its horizon's, and one that sets no glow round its moon has none
export const blendSkyState = (
  from: Readonly<BaseSkyState>,
  to: Readonly<BaseSkyState>,
  amount: number,
  skyState: BaseSkyState,
): void => {
  skyState.cloudLitColor.lerpColors(from.cloudLitColor, to.cloudLitColor, amount);
  skyState.cloudShadeColor.lerpColors(from.cloudShadeColor, to.cloudShadeColor, amount);
  skyState.fogColor?.lerpColors(from.fogColor ?? from.horizonColor, to.fogColor ?? to.horizonColor, amount);
  skyState.hemisphereGroundColor.lerpColors(from.hemisphereGroundColor, to.hemisphereGroundColor, amount);
  skyState.hemisphereIntensity = MathUtils.lerp(from.hemisphereIntensity, to.hemisphereIntensity, amount);
  skyState.hemisphereSkyColor.lerpColors(from.hemisphereSkyColor, to.hemisphereSkyColor, amount);
  skyState.horizonColor.lerpColors(from.horizonColor, to.horizonColor, amount);
  skyState.lightColor.lerpColors(from.lightColor, to.lightColor, amount);
  skyState.lightIntensity = MathUtils.lerp(from.lightIntensity, to.lightIntensity, amount);
  skyState.moonGlowColor?.lerpColors(from.moonGlowColor ?? NO_GLOW, to.moonGlowColor ?? NO_GLOW, amount);
  skyState.starIntensity = MathUtils.lerp(from.starIntensity, to.starIntensity, amount);
  skyState.zenithColor.lerpColors(from.zenithColor, to.zenithColor, amount);
};
