import { parseLevelOfDetail } from "#src/services/genshinAssets/shared/parseLevelOfDetail";

// Whether an object draws a finer mesh than the one its prefab names: the game's prefabs hold a part's coarsest level
// Alone, and the finer one, the object's own name, is streamed in over it by that name
export const checkIsStreamedMesh = (objectName: string, mesh: string): boolean => {
  const objectLevel = parseLevelOfDetail(objectName);
  const meshLevel = parseLevelOfDetail(mesh);
  return Boolean(
    objectLevel && meshLevel && objectLevel.part === meshLevel.part && objectLevel.level < meshLevel.level,
  );
};
