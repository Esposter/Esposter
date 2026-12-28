import type { ToonMaterialOptions, ToonNodeMaterial } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { createToonMaterial } from "genshin-engine";

// The material the parts of each light are drawn in, alike but for the light. Each part is drawn in the colours its
// Lofts carry, and the game outlines its characters and not what stands in its world
export const createPartMaterials = (
  options: Pick<ToonMaterialOptions, "lampLightNode" | "lightUniforms" | "rampTexture">,
): Record<PartLight, ToonNodeMaterial> => {
  const partOptions = { ...options, isOutlined: false, isVertexColors: true };
  return {
    [PartLight.Glowing]: createToonMaterial({ ...partOptions, isGlowing: true }),
    [PartLight.Plain]: createToonMaterial(partOptions),
    [PartLight.Shining]: createToonMaterial({ ...partOptions, isGlowing: true, isShining: true }),
  };
};
