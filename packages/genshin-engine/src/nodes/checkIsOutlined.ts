import type { Material } from "three";

// Whether the outline pass inks what a material draws: three's toon flag, read by its value, since a toon material that
// Is not outlined holds the flag as false. A wireframe is all edge already
export const checkIsOutlined = (material: Material): boolean => {
  const isToon =
    ("isMeshToonMaterial" in material && Boolean(material.isMeshToonMaterial)) ||
    ("isMeshToonNodeMaterial" in material && Boolean(material.isMeshToonNodeMaterial));
  return isToon && !("wireframe" in material && material.wireframe);
};
