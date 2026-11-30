import type { FaceDraw, ToonNodeMaterial } from "genshin-engine";

// A material as the builder keeps it: the shaded material, and the face draw of a face, which the frame's light sets
export interface AvatarMaterialRecord {
  faceDraw?: FaceDraw | undefined;
  material: ToonNodeMaterial;
}
