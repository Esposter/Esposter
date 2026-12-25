<script setup lang="ts">
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { FogUniforms, LightUniforms, SkyUniforms, WaterUniforms } from "genshin-engine";

import { useDrawnGeometries } from "#src/composables/useDrawnGeometries";
import { WATER_SURFACE_SIZE } from "#src/services/constants";
import {
  computeWaterBox,
  createUnderwaterFogState,
  createWaterFlowUniforms,
  createWaterMaterial,
  createWaterSurfacesGeometry,
  updateUnderwaterFog,
} from "genshin-engine";
import { Mesh, PlaneGeometry, Vector2, Vector3 } from "three";
import { computed } from "vue";
import { SceneMesh, useSceneFrame, useSceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  fogUniforms: FogUniforms;
  // The water's level at a point in the world's own coordinates, a region's own waters' or the world's sea's
  getWaterLevel: (x: number, z: number) => number;
  lightUniforms: LightUniforms;
  // The world coordinate the scene's origin stands on, which the floating origin moves
  origin: Vector3;
  // The regions in reach, each with the still waters the game places in it
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The level of the world's one sea
  seaLevel: number;
  skyUniforms: SkyUniforms;
  waterUniforms: WaterUniforms;
}

const { fogUniforms, getWaterLevel, lightUniforms, origin, regionDataMap, seaLevel, skyUniforms, waterUniforms } =
  defineProps<Props>();
// One square of water at the sea's level, kept under the camera, so every sea and lake the ground dips beneath
// Shows through it and the ground hides it everywhere else: one draw for all of them
const { own } = useSceneOwned();
const seaGeometry = own(new PlaneGeometry(WATER_SURFACE_SIZE, WATER_SURFACE_SIZE).rotateX(-Math.PI / 2));
const waterMaterial = own(createWaterMaterial(lightUniforms, skyUniforms, waterUniforms, createWaterFlowUniforms()));
const sea = new Mesh(seaGeometry, waterMaterial);
useSceneObject(sea);
// A region with waters of its own draws them in the sea's place, each at its level, so its low ground stands dry where
// The game places none
const ownWaters = computed(() =>
  Array.from(regionDataMap.values(), ({ waters }) => waters).filter(({ length }) => length > 0),
);
const ownWaterBoxes = computed(() => ownWaters.value.map((waters) => computeWaterBox(waters)));
const ownWaterGeometries = computed(() => ownWaters.value.map((waters) => createWaterSurfacesGeometry(waters)));
useDrawnGeometries(ownWaterGeometries);
// The one uniform every water and wet thing reads the level by, written here alone
const { level } = waterUniforms;
const underwaterFogState = createUnderwaterFogState();
const eye = new Vector3();
const eyePoint = new Vector2();
// After the sky, whose fog colour the water's replaces while the eye is under the surface
useSceneFrame(({ camera }) => {
  if (!camera) return;
  eye.copy(camera.position).add(origin);
  eyePoint.set(eye.x, eye.z);
  sea.position.set(Math.round(eye.x), seaLevel, Math.round(eye.z));
  sea.visible = !ownWaterBoxes.value.some((box) => box.containsPoint(eyePoint));
  level.value = getWaterLevel(eye.x, eye.z);
  updateUnderwaterFog(eye.y, waterUniforms, fogUniforms, underwaterFogState);
});
</script>

<template>
  <SceneMesh v-for="geometry of ownWaterGeometries" :key="geometry.uuid" :geometry :material="waterMaterial" />
</template>
