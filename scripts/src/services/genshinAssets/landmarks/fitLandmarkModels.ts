import type { ScenePart } from "#src/models/genshinAssets/fit/ScenePart";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { LandmarkPart } from "genshin-world/definitions";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { getMaterialTextureNames } from "#src/services/genshinAssets/fit/createMaterialPaintReader";
import { fitSceneParts } from "#src/services/genshinAssets/fit/fitSceneParts";
import { toPartPlacements } from "#src/services/genshinAssets/fit/toPartPlacements";
import { toSceneParts } from "#src/services/genshinAssets/fit/toSceneParts";
import { LandmarkModelRootMap } from "#src/services/genshinAssets/landmarks/LandmarkModelRootMap";
import { readDrawnScene } from "#src/services/genshinAssets/scene/readDrawnScene";
import { readComponentPlacements } from "#src/services/genshinAssets/shared/readComponentPlacements";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { toRightHandedRotation } from "#src/services/genshinAssets/shared/toRightHandedRotation";
import { mapVector } from "#src/services/shared/mapVector";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { GameDataset, LandmarkModelId } from "genshin-world/definitions";

// The meshes a landmark's prefab is built from: its effects are named for the effect or not at all, and a glow is a
// Card drawn over the mesh it lights
const LANDMARK_MESH_REGEX = /^(?:Property|Stages)_(?!.*_Glow)/u;
// The landmark models' fit, published as a record a model, so a region reads only those its landmarks are drawn as: the
// Parts its prefab draws, each in its mesh's own frame and fitted once however many models draw it, and the places they
// Stand in its prefab's frame
export const fitLandmarkModels = async (): Promise<GameDataBuild> => {
  const [{ materials, placements }, objectPlacements] = await Promise.all([
    readDrawnScene(DerivedAssetComponent.Landmarks),
    readComponentPlacements(DerivedAssetComponent.Landmarks),
  ]);
  // A prefab keeps the place it was made at, which the game drops as it sets the prefab down
  const rootPositionMap = new Map(
    objectPlacements.filter(({ name, root }) => name === root).map(({ position, root }) => [root, position] as const),
  );
  // An effect draws a mesh again in materials with no surface of their own, over the part it plays on
  const drawnPlacements = placements.filter(
    ({ materials: names, mesh }) =>
      LANDMARK_MESH_REGEX.test(mesh) && names.some((name) => getMaterialTextureNames(takeOne(materials, name)).base),
  );
  const parts = toSceneParts(
    drawnPlacements.map(({ materials: names, mesh, position, root, rotation, scale }) => ({
      materials: names,
      mesh,
      position: toRightHanded(mapVector((axis) => position[axis] - (rootPositionMap.get(root)?.[axis] ?? 0))),
      rotation: toRightHandedRotation(rotation),
      scale,
    })),
  );
  const rootPartsMap = new Map<string, ScenePart[]>();
  for (const [index, { root }] of drawnPlacements.entries())
    rootPartsMap.set(root, [...(rootPartsMap.get(root) ?? []), takeOne(parts, index)]);
  const fittedParts = await fitSceneParts<LandmarkPart>(
    DerivedAssetComponent.Landmarks,
    parts,
    materials,
    new URL("landmarkPartWorker.ts", import.meta.url),
  );
  const objects = Object.fromEntries(
    Object.values(LandmarkModelId).map((id) => {
      const { name } = LandmarkModelRootMap[id];
      const modelPlacements = toPartPlacements(rootPartsMap.get(name) ?? [], fittedParts);
      if (modelPlacements.length === 0)
        throw new InvalidOperationError(Operation.Read, name, "draws no part of its own");
      const modelParts = Object.fromEntries(
        modelPlacements.map(({ mesh }) => [mesh, takeOne(fittedParts, mesh)] as const),
      );
      return [`${GameDataset.LandmarkModels}/${id}`, { parts: modelParts, placements: modelPlacements }];
    }),
  );
  return {
    notes: [`landmark models: ${Object.keys(objects).length} models of ${Object.keys(fittedParts).length} parts`],
    objects,
  };
};
