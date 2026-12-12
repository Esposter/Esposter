<script setup lang="ts">
import type { SurfaceDetail, ToonNodeMaterial } from "genshin-engine";
import type { BufferGeometry, ColorRepresentation } from "three";

import { createObjectSurfaceUserData } from "genshin-engine";
import { SceneMesh, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The part's colour, which its surface is drawn in
  color: ColorRepresentation;
  // The part's detail, the bands and grain its surface carries, when it has any
  detail?: SurfaceDetail | undefined;
  // The part's geometry, built for this part alone, which the part disposes once when it unmounts
  geometry: BufferGeometry;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  material: ToonNodeMaterial;
  // Where the part stands in its landmark's group, when it stands off the group's origin
  position?: readonly [x: number, y: number, z: number] | undefined;
}

const { color, detail, geometry, material, position } = defineProps<Props>();
const { own } = useSceneOwned();
own(geometry);
const userData = createObjectSurfaceUserData(color, detail);
</script>

<template>
  <SceneMesh :geometry :material :position :user-data is-casting-shadow is-receiving-shadow />
</template>
