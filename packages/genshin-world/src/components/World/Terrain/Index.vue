<script setup lang="ts">
import type { DevRegistry } from "#src/models/dev/DevRegistry";
import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { LaidRegion } from "#src/models/world/LaidRegion";
import type { TerrainWorkerGround } from "#src/models/world/TerrainWorkerGround";
import type { LightUniforms, TerrainOptions, TerrainSelection, WaterUniforms, WindUniforms } from "genshin-engine";
import type { DataTexture } from "three";

import { useTerrainReceive } from "#src/composables/useTerrainReceive";
import { useTerrainResidency } from "#src/composables/useTerrainResidency";
import { useTerrainSelection } from "#src/composables/useTerrainSelection";
import { useTerrainWorkers } from "#src/composables/useTerrainWorkers";
import { useWriteOnChange } from "#src/composables/useWriteOnChange";
import { takeOne } from "@esposter/shared";
import {
  checkTerrainTileCasts,
  computeTerrainIndices,
  createFlowerMaterial,
  createTerrainMaterial,
  getTerrainTileLevel,
} from "genshin-engine";
import { BufferAttribute, Group, Mesh, Vector3 } from "three";
import { uniform } from "three/tsl";
import { SceneObject, useSceneContext, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // An arriving region's ground is sent to the workers through it, one worker a frame
  arrivalQueue: ArrivalQueue;
  // Starts one of the pool's workers, which the app builds with its bundler from the package's worker entry
  createTerrainWorker: () => Worker;
  // The development registry the settled read is registered with, given in development alone
  devRegistry?: DevRegistry | undefined;
  // Written each frame with the tiles drawn, for whatever else reads the ground, such as the grass's capture
  draws: TerrainSelection;
  // Whether the region the camera stands in has arrived or failed, so no ground under the view is still coming. The
  // Terrain is not ready before then, since a ground arriving after would rebuild the tiles its first view waited on
  isGroundSettled: boolean;
  // What each region has laid over Windrise's ground so far, a new map each time any of it arrives
  laidRegionMap: ReadonlyMap<string, LaidRegion>;
  lightUniforms: LightUniforms;
  // The world coordinate the scene's origin stands on, which the floating origin moves
  origin: Vector3;
  rampTexture: DataTexture;
  // How far from the eye the sun's shadows reach, past which a ring's tiles are drawn into no shadow map
  shadowReach: number;
  terrainOptions: TerrainOptions;
  // The records each worker computes its tiles over, loaded into it as it starts
  terrainWorkerGround: TerrainWorkerGround;
  // The region's water, whose caustics shimmer on the ground under it
  waterUniforms?: undefined | WaterUniforms;
  // The wind the flowers scattered on the finest tiles sway in
  windUniforms: WindUniforms;
}

const {
  arrivalQueue,
  createTerrainWorker,
  devRegistry,
  draws,
  isGroundSettled,
  laidRegionMap,
  lightUniforms,
  origin,
  rampTexture,
  shadowReach,
  terrainOptions,
  terrainWorkerGround,
  waterUniforms,
  windUniforms,
} = defineProps<Props>();
const emit = defineEmits<{ ready: []; rebuild: [] }>();
const { camera, renderer, scene } = useSceneContext();
const { cellsPerSide } = terrainOptions;
const morphEye = uniform(new Vector3());
// The box the terrain is bounded by, read by the material's lift as its uniforms, which follow the options as a ground
// Widens them
const terrainBox = { maxHeight: uniform(terrainOptions.maxHeight), minHeight: uniform(terrainOptions.minHeight) };
useWriteOnChange([() => terrainOptions.maxHeight, () => terrainOptions.minHeight], () => {
  terrainBox.maxHeight.value = terrainOptions.maxHeight;
  terrainBox.minHeight.value = terrainOptions.minHeight;
});
const { own } = useSceneOwned();
const terrainMaterial = createTerrainMaterial(
  terrainOptions,
  terrainBox,
  morphEye,
  { lightUniforms, rampTexture },
  waterUniforms,
);
own(terrainMaterial);
const tileIndices = computeTerrainIndices(cellsPerSide);
const index = new BufferAttribute(tileIndices, 1);
// Every finest tile's flowers are one instanced draw of the one flower in the one flower material, a child of its
// Tile's mesh, so they show, hide and go with the tile
const flowerMaterial = own(createFlowerMaterial({ lightUniforms, rampTexture }, windUniforms));
// Every held tile is a mesh in this group, shown only while it is drawn, so a tile coming back into range costs a flag
const tileGroup = new Group();
const checkIsNear = (key: number): boolean => checkTerrainTileCasts(terrainOptions, key, shadowReach);
const workers = useTerrainWorkers({
  createTerrainWorker,
  onTerrainTile: (terrainTile) => {
    receiveTile(terrainTile);
  },
  onTileFailed: (key) => failTile(key),
  terrainWorkerGround,
});
own({ dispose: () => workers.terminate() });
const { disposeTileMesh, endRefresh, failTile, getRing, ringDrawnKeysMap, ringMap, tileStreamer } = useTerrainResidency(
  {
    arrivalQueue,
    // The selection is made below, so the residency reads its check through this closure, once the selection exists
    checkIsSettled: () => checkIsSettled(),
    devRegistry,
    laidRegionMap: () => laidRegionMap,
    postTile: workers.postTile,
    postToWorker: workers.postToWorker,
    terrainMaterial,
    terrainOptions,
    tileGroup,
    tileIndices,
  },
);
const receiveTile = useTerrainReceive({
  checkIsNear,
  disposeTileMesh,
  failTile,
  flowerMaterial,
  getCamera: () => camera.value,
  getRing,
  getScene: () => scene,
  index,
  onTileRebuilt: () => emit("rebuild"),
  renderer,
  terrainMaterial,
  terrainOptions,
  tileGroup,
  tileStreamer,
});
const { checkIsSettled, select, settle, shown, viewDraws } = useTerrainSelection({
  draws,
  endRefresh,
  isGroundSettled: () => isGroundSettled,
  onReady: () => emit("ready"),
  terrainOptions,
  tileStreamer,
});
// Sets the visibility of each tile a selection holds
const setSelectionVisible = (selection: TerrainSelection, visible: boolean) => {
  for (let drawIndex = 0; drawIndex < selection.count; drawIndex++) {
    const tile = tileStreamer.get(takeOne(selection.keys, drawIndex));
    if (tile instanceof Mesh) tile.visible = visible;
  }
};

useSceneFrame(({ camera: activeCamera }) => {
  if (!activeCamera) return;
  select(activeCamera, origin);
  // The eye the ground morphs by is written here too, so every pass of the frame draws the ground the view selected
  morphEye.value.setFromMatrixPosition(activeCamera.matrixWorld);
  setSelectionVisible(shown, false);
  for (const drawnKeys of ringDrawnKeysMap.values()) drawnKeys.length = 0;
  setSelectionVisible(draws, true);
  for (let drawIndex = 0; drawIndex < viewDraws.count; drawIndex++) {
    const key = takeOne(viewDraws.keys, drawIndex);
    if (!checkIsNear(key)) ringDrawnKeysMap.get(getTerrainTileLevel(key))?.push(key);
  }
  for (const [level, ring] of ringMap) ring.draw(ringDrawnKeysMap.get(level) ?? []);
  for (let drawIndex = 0; drawIndex < draws.count; drawIndex++) shown.keys[drawIndex] = takeOne(draws.keys, drawIndex);
  shown.count = draws.count;
  settle();
});
</script>

<template>
  <SceneObject :object="tileGroup" />
</template>
