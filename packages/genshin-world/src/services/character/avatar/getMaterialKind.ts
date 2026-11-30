import { CharacterMaterialKind } from "genshin-engine";

// A material's kind is its name's suffix in the export: the face and the hair are drawn as their own kinds, the rest as
// A body
export const getMaterialKind = (materialName: string): CharacterMaterialKind => {
  if (materialName.endsWith("Face")) return CharacterMaterialKind.Face;
  if (materialName.endsWith("Hair")) return CharacterMaterialKind.Hair;
  return CharacterMaterialKind.Body;
};
