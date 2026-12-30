<script setup lang="ts">
import type { RegionId } from "#src/models/shared/RegionId";
import type { FogUniforms, HaloGroup, LightUniforms } from "genshin-engine";

import WorldHalosMesh from "#src/components/World/Halos/Mesh/Index.vue";
import { HALO_STAND_IN_GROUPS } from "#src/services/world/constants";
import { createHaloMaterial } from "genshin-engine";
import { useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The haze a far halo's light is seen through
  fogUniforms: FogUniforms;
  // Whether the world is shown. Until it is, a halo of no size is drawn, whose drawing builds the one program every
  // Region's halos share, so the first region to arrive never waits on it
  isWorldReady: boolean;
  lightUniforms: LightUniforms;
  // The soft discs and rays of light each region in reach hangs in its air
  regionHaloGroupsMap: ReadonlyMap<RegionId, readonly HaloGroup[]>;
}

const { fogUniforms, lightUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
const haloMaterial = own(createHaloMaterial(lightUniforms, fogUniforms));
</script>

<template>
  <WorldHalosMesh :halo-groups="HALO_STAND_IN_GROUPS" :halo-material :is-visible="!isWorldReady" />
  <template v-for="[regionId, haloGroups] of regionHaloGroupsMap" :key="regionId">
    <WorldHalosMesh v-if="haloGroups.length > 0" :halo-groups :halo-material is-visible />
  </template>
</template>
