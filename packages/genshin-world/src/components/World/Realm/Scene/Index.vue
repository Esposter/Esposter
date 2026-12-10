<script setup lang="ts">
import {
  HOME_REALM_EXIT_POINT,
  HOME_REALM_GROUND_HEIGHT,
  HOME_REALM_ISLAND_RADIUS,
  HOME_REALM_STEWARD_POINT,
} from "#src/services/home/constants";
import { CylinderGeometry, Mesh, MeshStandardMaterial } from "three";
import {
  SceneAmbientLight,
  SceneBoxGeometry,
  SceneDirectionalLight,
  SceneMesh,
  SceneObject,
  SceneStandardMaterial,
  useSceneOwned,
} from "vue-threejs-headless";

const { own } = useSceneOwned();
// The island is a flat disc of the realm's ground, the stand-in for the realm's layout until the PC exports it
const island = new Mesh(
  own(new CylinderGeometry(HOME_REALM_ISLAND_RADIUS, HOME_REALM_ISLAND_RADIUS, 1, 48)),
  own(new MeshStandardMaterial({ color: "#8fbf7a" })),
);
island.position.set(0, HOME_REALM_GROUND_HEIGHT - 0.5, 0);
</script>

<template>
  <SceneAmbientLight :intensity="1" />
  <SceneDirectionalLight :intensity="2" :position="[10, 20, 10]" />
  <SceneObject :object="island" />
  <SceneMesh :position="[HOME_REALM_STEWARD_POINT.x, HOME_REALM_GROUND_HEIGHT + 1, HOME_REALM_STEWARD_POINT.z]">
    <SceneBoxGeometry :width="1" :height="2" :depth="1" />
    <SceneStandardMaterial color="#d9c7a0" />
  </SceneMesh>
  <SceneMesh :position="[HOME_REALM_EXIT_POINT.x, HOME_REALM_GROUND_HEIGHT + 0.5, HOME_REALM_EXIT_POINT.z]">
    <SceneBoxGeometry :width="1" :height="1" :depth="1" />
    <SceneStandardMaterial color="#6aa7d6" />
  </SceneMesh>
</template>
