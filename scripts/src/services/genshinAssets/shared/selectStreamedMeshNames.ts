import { checkIsStreamedMesh } from "#src/services/genshinAssets/shared/checkIsStreamedMesh";
import { parseLevelOfDetail } from "#src/services/genshinAssets/shared/parseLevelOfDetail";

// The finer meshes the game streams in over the coarse ones its prefabs name: each object named for a level of a part
// Whose mesh, among those the objects draw, is a coarser one
export const selectStreamedMeshNames = (objectNames: Iterable<string>, meshNames: Iterable<string>): Set<string> => {
  const partMeshesMap = Map.groupBy(meshNames, (mesh) => parseLevelOfDetail(mesh)?.part);
  return new Set(
    [...objectNames].filter((name) => {
      const meshes = partMeshesMap.get(parseLevelOfDetail(name)?.part) ?? [];
      return !meshes.includes(name) && meshes.some((mesh) => checkIsStreamedMesh(name, mesh));
    }),
  );
};
