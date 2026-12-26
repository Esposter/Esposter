<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LandmarkKind } from "#src/models/world/LandmarkKind";
import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LandmarkCollider, LightUniforms, PlacedGeometry } from "genshin-engine";
import type { BatchedMesh, DataTexture } from "three";

import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { checkIsModelledLandmark } from "#src/services/world/checkIsModelledLandmark";
import { createLandmarkModelGeometries } from "#src/services/world/createLandmarkModelGeometries";
import { getExportedLandmarkIds } from "#src/services/world/getExportedLandmarkIds";
import { takeOne } from "@esposter/shared";
import { watchImmediate } from "@vueuse/core";
import { createPlacedMesh, createToonMaterial } from "genshin-engine";
import { Matrix4 } from "three";
import { computed, onUnmounted, shallowRef } from "vue";
import { SceneGroup, SceneObject, useSceneOwned } from "vue-threejs-headless";

interface KindModels {
  kind: LandmarkKind;
  meshes: BatchedMesh[];
}

interface Props {
  // The world's ground at a point in its own coordinates, which each landmark stands on
  getGroundHeight: (x: number, z: number) => number;
  // The kinds a witness render draws in place of ours, which stay mounted, unseen
  hiddenKinds: LandmarkKind[];
  // The witness family each kind's landmarks stand for, marked on their group so a witness render draws ours of it
  kindFamilyMap?: Partial<Record<LandmarkKind, string>> | undefined;
  // What the body and the camera collide with, given every landmark of the regions in reach
  landmarkCollider: LandmarkCollider;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
  // The regions in reach, each with the models its landmarks are drawn as
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The game's own exports the world draws in place of each landmark standing within a family of theirs, which the body
  // And the camera still collide with ours of
  sceneExportMap: ReadonlyMap<string, SceneExport>;
}

const {
  getGroundHeight,
  kindFamilyMap = {},
  landmarkCollider,
  lightUniforms,
  rampTexture,
  regionDataMap,
  sceneExportMap,
} = defineProps<Props>();
const { own } = useSceneOwned();
// The models are drawn in the colours their parts carry, and the game outlines its characters and not what they visit
const modelOptions = { isOutlined: false, isVertexColors: true, lightUniforms, rampTexture };
const modelMaterial = own(createToonMaterial(modelOptions));
const glowingModelMaterial = own(createToonMaterial({ ...modelOptions, isGlowing: true }));
// Each model's geometries, built once as the first landmark drawn as it comes in reach
const modelGeometriesMap = new Map<LandmarkModelId, ReturnType<typeof createLandmarkModelGeometries>>();
const getModelGeometries = (modelId: LandmarkModelId, model: LandmarkModel) => {
  let geometries = modelGeometriesMap.get(modelId);
  if (!geometries) {
    geometries = createLandmarkModelGeometries(model);
    own(geometries.plain);
    if (geometries.glowing) own(geometries.glowing);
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
const toPlacedModels = (
  landmarks: typeof stoodLandmarks.value,
): Record<keyof ReturnType<typeof createLandmarkModelGeometries>, PlacedGeometry[]> => {
  const placedModels: Record<"glowing" | "plain", PlacedGeometry[]> = { glowing: [], plain: [] };
  for (const [modelId, modelLandmarks] of Map.groupBy(landmarks, (landmark) => landmark.modelId)) {
    const { glowing, plain } = getModelGeometries(modelId, takeOne(modelLandmarks).model);
    const matrices = modelLandmarks.map(({ height, position: { x, z }, rotation }) =>
      new Matrix4().makeRotationY(rotation).setPosition(x, height, z),
    );
    if (glowing) placedModels.glowing.push({ geometry: glowing, matrices });
    placedModels.plain.push({ geometry: plain, matrices });
  }
  return placedModels;
};
// The landmarks are drawn a mesh a kind, so a kind the witness draws is hidden whole
const kindModelsList = shallowRef<KindModels[]>([]);
const drawKindModels = (landmarks: typeof stoodLandmarks.value) => {
  for (const { meshes } of kindModelsList.value) for (const mesh of meshes) mesh.dispose();
  const kindLandmarksMap = Map.groupBy(
    landmarks.filter(({ isDrawn }) => isDrawn),
    ({ kind }) => kind,
  );
  kindModelsList.value = Array.from(kindLandmarksMap, ([kind, kindLandmarks]) => {
    const { glowing, plain } = toPlacedModels(kindLandmarks);
    const mesh = createPlacedMesh(plain, modelMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return { kind, meshes: glowing.length > 0 ? [mesh, createPlacedMesh(glowing, glowingModelMaterial)] : [mesh] };
  });
};
// The meshes are built again only as a landmark comes, goes or is stood anew, by a key of what places each, and never
// In a computed. A build is timed as the load step `landmark-models`
watchImmediate(
  () => stoodLandmarks.value.map(({ height, id, isDrawn }) => `${id}:${height}:${isDrawn}`).join(","),
  () => {
    const start = performance.now();
    drawKindModels(stoodLandmarks.value);
    landmarkCollider.syncPlacedGeometries("landmark-models", toPlacedModels(stoodLandmarks.value).plain);
    performance.measure(`${LOAD_STEP_MEASURE_PREFIX}landmark-models`, { start });
  },
);
onUnmounted(() => {
  drawKindModels([]);
  landmarkCollider.syncPlacedGeometries("landmark-models", []);
});
</script>

<template>
  <SceneGroup
    v-for="{ kind, meshes } of kindModelsList"
    :key="kind"
    :is-visible="!hiddenKinds.includes(kind)"
    :user-data="{ [SCENE_FAMILY_KEY]: kindFamilyMap[kind] }"
  >
    <SceneObject v-for="mesh of meshes" :key="mesh.uuid" :object="mesh" />
  </SceneGroup>
</template>
