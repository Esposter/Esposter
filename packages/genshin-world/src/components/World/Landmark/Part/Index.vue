<script setup lang="ts">
import type { SurfaceDetail, ToonNodeMaterial } from "genshin-engine";
import type { BufferGeometry, ColorRepresentation } from "three";

import { createObjectSurfaceUserData } from "genshin-engine";
import { computed } from "vue";
import { SceneMesh } from "vue-threejs-headless";

interface Props {
  // The part's colour, which its surface is drawn in
  color: ColorRepresentation;
  // The part's detail, the bands and grain its surface carries, when it has any
  detail?: SurfaceDetail | undefined;
  // The part's geometry, built for this part alone by the landmark that draws it, which disposes it when it unmounts
  geometry: BufferGeometry;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  material: ToonNodeMaterial;
  // Where the part stands in its landmark's group, when it stands off the group's origin
  position?: readonly [x: number, y: number, z: number] | undefined;
}

const { color, detail } = defineProps<Props>();
const userData = computed(() => createObjectSurfaceUserData(color, detail));
</script>

<template>
  <SceneMesh :geometry :material :position :user-data is-casting-shadow is-receiving-shadow />
</template>
