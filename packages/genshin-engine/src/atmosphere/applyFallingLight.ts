import type { BaseSkyState } from "#src/models/atmosphere/BaseSkyState";
import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { PostUniforms } from "#src/models/post/PostUniforms";

import { OUTLINE_COLOR } from "#src/post/constants";
import { Color } from "three";

const outlineColor = new Color(OUTLINE_COLOR);
const fallingLight = new Color();
const lightShare = new Color();
// What is drawn in a colour of its own rather than lit by the scene's lights, lit by what falls on open ground: the
// Outlines, and the rim, which takes the horizon's colour. The light is the hemisphere's sky and the sun's or the
// Moon's together, over pi as a surface sends it back, which is close to one at noon. So an outline or a rim drawn by
// Day is unchanged, and by night neither glows against what it is drawn on
export const applyFallingLight = (
  {
    hemisphereIntensity,
    hemisphereSkyColor,
    horizonColor,
    lightColor,
    lightIntensity,
  }: Readonly<
    Pick<BaseSkyState, "hemisphereIntensity" | "hemisphereSkyColor" | "horizonColor" | "lightColor" | "lightIntensity">
  >,
  { lightUniforms, postUniforms }: { lightUniforms: LightUniforms; postUniforms: PostUniforms },
): void => {
  fallingLight
    .copy(hemisphereSkyColor)
    .multiplyScalar(hemisphereIntensity)
    .add(lightShare.copy(lightColor).multiplyScalar(lightIntensity))
    .multiplyScalar(1 / Math.PI);
  lightUniforms.rimColor.value.copy(horizonColor).multiply(fallingLight);
  postUniforms.outlineColor.value.copy(outlineColor).multiply(fallingLight);
};
