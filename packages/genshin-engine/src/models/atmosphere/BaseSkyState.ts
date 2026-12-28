import type { Color } from "three";

// The part of the sky a keyframe sets and the clock blends between neighbouring keyframes: the sky's top, bottom and
// Cloud colours, the ambient hemisphere's, the light's and the stars'
export interface BaseSkyState {
  cloudLitColor: Color;
  cloudShadeColor: Color;
  // The haze's own colour where a sky sets one apart from its horizon's, as a sea of cloud lit under it or a city does
  fogColor?: Color;
  hemisphereGroundColor: Color;
  hemisphereIntensity: number;
  hemisphereSkyColor: Color;
  horizonColor: Color;
  // The sun's by day and the moon's by night, near zero where one hands over to the other at the horizon
  lightColor: Color;
  lightIntensity: number;
  // The glow round the moon at its strength, where a sky has one
  moonGlowColor?: Color;
  starIntensity: number;
  zenithColor: Color;
}
