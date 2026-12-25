<script setup lang="ts">
import type {
  GrassRing,
  GrassTrail,
  GroundCapture,
  LightUniforms,
  QualityTier,
  TerrainOptions,
  TerrainSelection,
  WaterUniforms,
  WindUniforms,
} from "genshin-engine";
import type { DataTexture } from "three";

import {
  GRASS_BLADE_SEGMENT_COUNT,
  GRASS_CAPTURE_SIZE,
  GRASS_RECAPTURE_DISTANCE,
  TILE_SELECTION_CAPACITY,
} from "#src/services/constants";
import { withOffscreenRender } from "#src/services/world/withOffscreenRender";
import {
  checkTerrainDrawsChanged,
  computeGroundDistance,
  createGrassCulling,
  createGrassGeometry,
  createGrassMaterial,
  createTerrainSelection,
  QualityTierSettingsMap,
  renderGroundCapture,
} from "genshin-engine";
import { Matrix4, Mesh, Vector2, Vector3 } from "three";
import { uniform } from "three/tsl";
import { SceneObject, useSceneContext, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  bladeHeight: number;
  bladeWidth: number;
  // The bends the character leaves as it walks, which the grass parts round
  grassTrail: GrassTrail;
  // The ground under the camera from above, which this redraws as the camera moves and the rain's splashes read too
  groundCapture: GroundCapture;
  lightUniforms: LightUniforms;
  // The world coordinate the scene's origin stands on, which the floating origin moves
  origin: Vector3;
  qualityTier: QualityTier;
  rampTexture: DataTexture;
  rings: GrassRing[];
  // The tiles the terrain draws, so the capture is redrawn when the ground under it changes
  terrainDraws: TerrainSelection;
  terrainOptions: TerrainOptions;
  // How many tiles have been built again in place, each a change under the capture that the drawn tiles do not tell
  terrainRebuildCount: number;
  waterUniforms: WaterUniforms;
  windUniforms: WindUniforms;
}

const {
  bladeHeight,
  bladeWidth,
  grassTrail,
  groundCapture,
  lightUniforms,
  origin,
  qualityTier,
  rampTexture,
  rings,
  terrainDraws,
  terrainOptions,
  terrainRebuildCount,
  waterUniforms,
  windUniforms,
} = defineProps<Props>();
// The canvas mounts its pieces only once its renderer is ready, so its renderer and scene can be read here
const { renderer, scene } = useSceneContext();
const { own } = useSceneOwned();
const cameraGround = uniform(new Vector2());
const density = uniform(QualityTierSettingsMap[qualityTier].grassDensity);
// One mesh a ring, each a single draw of the blades its culling pass keeps, the pass's indirect count sizing the draw.
// Its matrix to clip space is refreshed each frame from the camera, so the pass tests the blades in view
const grassRings = rings.map((ring) => {
  const clipFromModel = uniform(new Matrix4());
  const culling = own(
    createGrassCulling({
      bladeHeight,
      cameraGround,
      clipFromModel,
      density,
      grassTrail,
      groundCapture,
      ring,
      segmentCount: GRASS_BLADE_SEGMENT_COUNT,
      waterUniforms,
      windUniforms,
    }),
  );
  const grassGeometry = own(createGrassGeometry(GRASS_BLADE_SEGMENT_COUNT, ring.cellsPerSide * ring.cellsPerSide));
  grassGeometry.setIndirect(culling.indirect);
  const grassMaterial = own(
    createGrassMaterial({
      bladeHeight,
      bladeWidth,
      cameraGround,
      cellIndex: culling.survivor,
      density,
      grassTrail,
      groundCapture,
      lightUniforms,
      rampTexture,
      ring,
      waterUniforms,
      windUniforms,
    }),
  );
  const grassMesh = new Mesh(grassGeometry, grassMaterial);
  grassMesh.frustumCulled = false;
  grassMesh.receiveShadow = true;
  return { clipFromModel, culling, grassMesh };
});
const eye = new Vector3();
const captureCenter = new Vector3();
const clipFromWorld = new Matrix4();
let hasCapture = false;
let capturedRebuildCount = 0;
const capturedDraws = createTerrainSelection(TILE_SELECTION_CAPACITY);
// The capture is redrawn only when the camera has crossed part of it, or a tile drawn under it has come, gone or been
// Built again. The terrain draws its tiles all round the eye, so turning the camera never changes them and never
// Redraws the capture
useSceneFrame(({ camera }) => {
  if (!camera) return;
  eye.copy(camera.position).add(origin);
  cameraGround.value.set(eye.x, eye.z);
  if (
    !hasCapture ||
    capturedRebuildCount !== terrainRebuildCount ||
    computeGroundDistance(eye, captureCenter) > GRASS_RECAPTURE_DISTANCE ||
    checkTerrainDrawsChanged(terrainOptions, capturedDraws, terrainDraws, captureCenter, GRASS_CAPTURE_SIZE / 2)
  ) {
    hasCapture = false;
    captureCenter.set(Math.round(eye.x), 0, Math.round(eye.z));
    withOffscreenRender(
      renderer,
      () => renderGroundCapture(renderer, scene, groundCapture, terrainOptions, captureCenter, origin),
      scene,
    );
    capturedDraws.keys.set(terrainDraws.keys.subarray(0, terrainDraws.count));
    capturedDraws.count = terrainDraws.count;
    capturedRebuildCount = terrainRebuildCount;
    hasCapture = true;
  }
  // Visibility and shading must sample the same ground, including on the first frame after a jump.
  clipFromWorld.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  for (const { clipFromModel, culling, grassMesh } of grassRings) {
    clipFromModel.value.multiplyMatrices(clipFromWorld, grassMesh.matrixWorld);
    culling.cull(renderer);
  }
});
</script>

<template>
  <SceneObject v-for="{ grassMesh } of grassRings" :key="grassMesh.uuid" :object="grassMesh" />
</template>
