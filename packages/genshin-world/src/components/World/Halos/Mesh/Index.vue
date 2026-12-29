<script setup lang="ts">
import type { HaloGroup } from "genshin-engine";
import type { Material } from "three";

import { createHaloGeometry } from "genshin-engine";
import { Mesh } from "three";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The halos drawn, by kind, which never change while the mesh stands
  haloGroups: readonly HaloGroup[];
  haloMaterial: Material;
  isVisible: boolean;
}

const { haloGroups, haloMaterial } = defineProps<Props>();
const { own } = useSceneOwned();
const mesh = new Mesh(own(createHaloGeometry(haloGroups)), haloMaterial);
// Its corners are spread in the shader, so its geometry's bounds are its centres' alone
mesh.frustumCulled = false;
</script>

<template>
  <SceneObject :is-visible :object="mesh" />
</template>
