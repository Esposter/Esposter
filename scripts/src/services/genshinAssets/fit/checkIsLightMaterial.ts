import type { SceneMaterial } from "genshin-engine";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";

// What a material that only adds to what stands behind it is blended by: all of that is kept
const KEEPING_DESTINATION_BLEND = 1;
// Whether a material draws light alone, as a flame's, a crystal's shimmer's or a ray's does, and nothing solid
export const checkIsLightMaterial = ({ floats }: Pick<SceneMaterial, "floats">): boolean =>
  floats[GlowShaderProperty.DestinationBlend] === KEEPING_DESTINATION_BLEND;
