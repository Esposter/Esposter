<script setup lang="ts">
import type { FogUniforms, HaloGroup, LightUniforms } from "genshin-engine";

import { createHaloGeometry, createHaloMaterial } from "genshin-engine";
import { Mesh } from "three";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The haze a far halo's light is seen through
  fogUniforms: FogUniforms;
  // The soft discs and rays of light a region hangs in its air, by kind, which never change while it is in reach
  haloGroups: readonly HaloGroup[];
  lightUniforms: LightUniforms;
}

const { fogUniforms, haloGroups, lightUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
const meshes = haloGroups.map((haloGroup) => {
  const material = createHaloMaterial(haloGroup.material, lightUniforms, fogUniforms);
  const mesh = new Mesh(own(createHaloGeometry(haloGroup)), own(material));
  // Its corners are spread in the shader, so its geometry's bounds are its centres' alone
  mesh.frustumCulled = false;
  return mesh;
});
</script>

<template>
  <SceneObject v-for="mesh of meshes" :key="mesh.uuid" :object="mesh" />
</template>
