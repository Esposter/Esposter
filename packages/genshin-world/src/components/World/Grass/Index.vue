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
import { isWebGPURenderer, useLoop, useTres } from "@tresjs/core";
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
import { onUnmounted } from "vue";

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
  waterUniforms,
  windUniforms,
} = defineProps<Props>();
const { camera, renderer, scene } = useTres();
const { onBeforeRender } = useLoop();
const cameraGround = uniform(new Vector2());
const density = uniform(QualityTierSettingsMap[qualityTier].grassDensity);
// One mesh a ring, each a single draw of the blades its culling pass keeps, the pass's indirect count sizing the draw.
// Its matrix to clip space is refreshed each frame from the camera, so the pass tests the blades in view
const grassRings = rings.map((ring) => {
  const clipFromModel = uniform(new Matrix4());
  const culling = createGrassCulling({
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
  });
  const grassGeometry = createGrassGeometry(GRASS_BLADE_SEGMENT_COUNT, ring.cellsPerSide * ring.cellsPerSide);
  grassGeometry.setIndirect(culling.indirect);
  const grassMesh = new Mesh(
    grassGeometry,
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
  grassMesh.frustumCulled = false;
  grassMesh.receiveShadow = true;
  return { clipFromModel, culling, grassMesh };
});
const eye = new Vector3();
const captureCenter = new Vector3();
const capturedDraws = createTerrainSelection(TILE_SELECTION_CAPACITY);
// The capture is redrawn only when the camera has crossed part of it or a tile drawn under it has come or gone. The
// Terrain draws its tiles all round the eye, so turning the camera never changes them and never redraws the capture
onBeforeRender(() => {
  const activeCamera = camera.value;
  if (!activeCamera || !isWebGPURenderer(renderer)) return;
  eye.copy(activeCamera.position).add(origin);
  cameraGround.value.set(eye.x, eye.z);
  for (const { clipFromModel, culling, grassMesh } of grassRings) {
    clipFromModel.value
      .multiplyMatrices(activeCamera.projectionMatrix, activeCamera.matrixWorldInverse)
      .multiply(grassMesh.matrixWorld);
    culling.cull(renderer);
  }
  const isFar = computeGroundDistance(eye, captureCenter) > GRASS_RECAPTURE_DISTANCE;
  if (
    !isFar &&
    !checkTerrainDrawsChanged(terrainOptions, capturedDraws, terrainDraws, captureCenter, GRASS_CAPTURE_SIZE / 2)
  )
    return;
  captureCenter.set(Math.round(eye.x), 0, Math.round(eye.z));
  capturedDraws.keys.set(terrainDraws.keys.subarray(0, terrainDraws.count));
  capturedDraws.count = terrainDraws.count;
  renderGroundCapture(renderer, scene.value, groundCapture, terrainOptions, captureCenter, origin);
});

onUnmounted(() => {
  for (const { culling, grassMesh } of grassRings) {
    grassMesh.geometry.dispose();
    grassMesh.material.dispose();
    culling.dispose();
  }
});
</script>

<template>
  <primitive v-for="{ grassMesh } of grassRings" :key="grassMesh.uuid" :object="grassMesh" />
</template>
