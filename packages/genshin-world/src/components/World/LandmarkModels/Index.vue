<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { LandmarkKind } from "#src/models/world/LandmarkKind";
import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LandmarkCollider, PlacedGeometry, ToonNodeMaterial } from "genshin-engine";
import type { BatchedMesh } from "three";

import { PartLight } from "#src/models/world/PartLight";
import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { disposeOnceUndrawn } from "#src/services/scene/disposeOnceUndrawn";
import { checkIsModelledLandmark } from "#src/services/world/checkIsModelledLandmark";
import { createLandmarkModelGeometries } from "#src/services/world/createLandmarkModelGeometries";
import { createPartMeshFillers } from "#src/services/world/createPartMeshFillers";
import { getExportedLandmarkIds } from "#src/services/world/getExportedLandmarkIds";
import { toPlacedParts } from "#src/services/world/toPlacedParts";
import { takeOne } from "@esposter/shared";
import { watchImmediate } from "@vueuse/core";
import { fillPlacedMesh } from "genshin-engine";
import { Matrix4 } from "three";
import { computed, onUnmounted, shallowReactive } from "vue";
import { SceneGroup, SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The models are built and drawn through it, one or one kind a frame, so an arriving region's hold no frame up
  arrivalQueue: ArrivalQueue;
  // The world's ground at a point in its own coordinates, which each landmark stands on
  getGroundHeight: (x: number, z: number) => number;
  // The kinds a witness render draws in place of ours, which stay mounted, unseen
  hiddenKinds: LandmarkKind[];
  // The witness family each kind's landmarks stand for, marked on their group so a witness render draws ours of it
  kindFamilyMap?: Partial<Record<LandmarkKind, string>> | undefined;
  // What the body and the camera collide with, given every landmark of the regions in reach
  landmarkCollider: LandmarkCollider;
  // The material the parts of each light are drawn in, which everything a region places shares
  partMaterials: Readonly<Record<PartLight, ToonNodeMaterial>>;
  // The regions in reach, each with the models its landmarks are drawn as
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The game's own exports the world draws in place of each landmark standing within a family of theirs, which the body
  // And the camera still collide with ours of
  sceneExportMap: ReadonlyMap<string, SceneExport>;
}

const {
  arrivalQueue,
  getGroundHeight,
  kindFamilyMap = {},
  landmarkCollider,
  partMaterials,
  regionDataMap,
  sceneExportMap,
} = defineProps<Props>();
// Each kind's meshes as they are drawn, an arrival whose shadows are cast
const emit = defineEmits<{ draw: [] }>();
const { own } = useSceneOwned();
// Each model's geometries, built once as the first landmark drawn as it comes in reach
const modelGeometriesMap = new Map<LandmarkModelId, ReturnType<typeof createLandmarkModelGeometries>>();
// The parts of a model still to be made into its geometries
const modelPartsMap = new Map<LandmarkModelId, ReturnType<typeof toPlacedParts>>();
const getModelGeometries = (modelId: LandmarkModelId, model: LandmarkModel) => {
  let geometries = modelGeometriesMap.get(modelId);
  if (!geometries) {
    geometries = createLandmarkModelGeometries(modelPartsMap.get(modelId) ?? toPlacedParts(model));
    modelPartsMap.delete(modelId);
    for (const geometry of geometries.values()) own(geometry);
    modelGeometriesMap.set(modelId, geometries);
  }
  return geometries;
};
// Every modelled landmark of the regions in reach at the height the ground stands it, which moves as a region's laid
// Ground arrives after its landmarks
const stoodLandmarks = computed(() => {
  const landmarks = [...regionDataMap.values()].flatMap(({ landmarkModelMap, landmarks: regionLandmarks }) =>
    regionLandmarks
      .filter((landmark) => checkIsModelledLandmark(landmark))
      .flatMap((landmark) => {
        const model = landmarkModelMap.get(landmark.modelId);
        return model ? [{ landmark, model }] : [];
      }),
  );
  const exportedLandmarkIds = getExportedLandmarkIds(
    landmarks.map(({ landmark }) => landmark),
    sceneExportMap.values(),
  );
  return landmarks.map(({ landmark: { heightOffset, id, kind, modelId, position, rotation }, model }) => ({
    height: getGroundHeight(position.x, position.z) + heightOffset,
    id,
    isDrawn: !exportedLandmarkIds.has(id),
    kind,
    model,
    modelId,
    position,
    rotation,
  }));
});
const toPlacedModels = (landmarks: typeof stoodLandmarks.value): Record<PartLight, PlacedGeometry[]> => {
  const placedModels: Record<PartLight, PlacedGeometry[]> = {
    [PartLight.Glowing]: [],
    [PartLight.Plain]: [],
    [PartLight.Shining]: [],
  };
  for (const [modelId, modelLandmarks] of Map.groupBy(landmarks, (landmark) => landmark.modelId)) {
    const lightGeometryMap = getModelGeometries(modelId, takeOne(modelLandmarks).model);
    const matrices = modelLandmarks.map(({ height, position: { x, z }, rotation }) =>
      new Matrix4().makeRotationY(rotation).setPosition(x, height, z),
    );
    for (const [light, geometry] of lightGeometryMap) placedModels[light].push({ geometry, matrices });
  }
  return placedModels;
};
// The landmarks are drawn a mesh a kind for each light, so a kind the witness draws is hidden whole
const kindMeshesMap = shallowReactive(new Map<LandmarkKind, BatchedMesh[]>());
const drawKind = (kind: LandmarkKind, landmarks: typeof stoodLandmarks.value) => {
  const oldMeshes = kindMeshesMap.get(kind) ?? [];
  const drawnLandmarks = landmarks.filter((landmark) => landmark.isDrawn && landmark.kind === kind);
  if (drawnLandmarks.length === 0) kindMeshesMap.delete(kind);
  else
    kindMeshesMap.set(
      kind,
      createPartMeshFillers(toPlacedModels(drawnLandmarks), partMaterials).map((filler) => {
        fillPlacedMesh(filler);
        return filler.mesh;
      }),
    );
  disposeOnceUndrawn(oldMeshes);
};
// Builds a step of one model standing that has no geometries yet, its parts and then the geometries they make up, and
// Returns whether there was one to build
const buildNextModel = (): boolean => {
  const landmark = stoodLandmarks.value.find(({ modelId }) => !modelGeometriesMap.has(modelId));
  if (!landmark) return false;
  const { model, modelId } = landmark;
  if (modelPartsMap.has(modelId)) getModelGeometries(modelId, model);
  else modelPartsMap.set(modelId, toPlacedParts(model));
  return true;
};
// The kinds still to be drawn anew
const staleKinds = new Set<LandmarkKind>();
// The meshes are built again only as a landmark comes, goes or is stood anew, by a key of what places each, and never
// In a computed: each model's geometries first, then what is collided with, then each kind's meshes. A build is timed
// As the load step `landmark-models`
watchImmediate(
  () => stoodLandmarks.value.map(({ height, id, isDrawn }) => `${id}:${height}:${isDrawn}`).join(","),
  () => {
    const start = performance.now();
    for (const kind of [...kindMeshesMap.keys(), ...stoodLandmarks.value.map((landmark) => landmark.kind)])
      staleKinds.add(kind);
    arrivalQueue.add(() => buildNextModel());
    arrivalQueue.add(() => {
      landmarkCollider.syncPlacedGeometries(
        "landmark-models",
        Object.values(toPlacedModels(stoodLandmarks.value)).flat(),
      );
      return false;
    });
    for (const kind of staleKinds)
      arrivalQueue.add(() => {
        // Another build may have drawn it already
        if (!staleKinds.delete(kind)) return false;
        drawKind(kind, stoodLandmarks.value);
        emit("draw");
        if (staleKinds.size === 0) performance.measure(`${LOAD_STEP_MEASURE_PREFIX}landmark-models`, { start });
        return false;
      });
  },
);
onUnmounted(() => {
  disposeOnceUndrawn([...kindMeshesMap.values()].flat());
  landmarkCollider.syncPlacedGeometries("landmark-models", []);
});
</script>

<template>
  <SceneGroup
    v-for="[kind, meshes] of kindMeshesMap"
    :key="kind"
    :is-visible="!hiddenKinds.includes(kind)"
    :user-data="{ [SCENE_FAMILY_KEY]: kindFamilyMap[kind] }"
  >
    <SceneObject v-for="mesh of meshes" :key="mesh.uuid" :object="mesh" />
  </SceneGroup>
</template>
