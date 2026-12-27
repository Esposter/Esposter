<script setup lang="ts">
import type { FogUniforms, Halo, LightUniforms } from "genshin-engine";

import { createHaloGeometry, createHaloMaterial } from "genshin-engine";
import { Mesh } from "three";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The haze a far disc's light is seen through
  fogUniforms: FogUniforms;
  // The soft discs of light a region hangs round its lamps, which never change while it is in reach
  halos: readonly Halo[];
  lightUniforms: LightUniforms;
}

const { fogUniforms, halos, lightUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
const mesh = new Mesh(own(createHaloGeometry(halos)), own(createHaloMaterial(lightUniforms, fogUniforms)));
// Its corners are spread in the shader, so its geometry's bounds are its centres' alone
mesh.frustumCulled = false;
</script>

<template>
  <SceneObject :object="mesh" />
</template>
