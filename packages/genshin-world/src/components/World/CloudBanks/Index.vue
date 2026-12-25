<script setup lang="ts">
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { SkyUniforms } from "genshin-engine";

import { CLOUD_BANK_OPTIONS } from "#src/services/constants";
import { createLoginCloudAtlas } from "#src/services/login/cloud/createLoginCloudAtlas";
import { watchImmediate } from "@vueuse/core";
import { createCloudBandSprite, placeCloudBand } from "genshin-engine";
import { shallowRef } from "vue";
import { SceneObject, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The share of the banks' clouds drawn
  cover: number;
  // The regions in reach, one of whose painted clouds the banks are drawn from
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  skyUniforms: SkyUniforms;
}

const { cover, regionDataMap, skyUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
// The banks along the horizon, made once as the first region that draws any comes in reach and kept after, since every
// Region's are of the same painted clouds
const banks = shallowRef<ReturnType<typeof createCloudBandSprite>>();
watchImmediate(
  () => Array.from(regionDataMap.values(), ({ cloudBank }) => cloudBank).find(Boolean),
  (cloudBank) => {
    if (!cloudBank || banks.value) return;
    const spriteCount = cloudBank.sprites.length;
    const options = { aspect: cloudBank.aspect, isBehindLand: true, spriteCount };
    const placements = placeCloudBand(CLOUD_BANK_OPTIONS, spriteCount);
    banks.value = own(createCloudBandSprite(own(createLoginCloudAtlas(cloudBank)), placements, options, skyUniforms));
  },
);
// The banks are the sky's, so they keep their distance from the eye wherever it goes
useSceneFrame(({ camera }) => {
  if (!banks.value || !camera) return;
  banks.value.cover.value = cover;
  banks.value.sprite.position.copy(camera.position);
});
</script>

<template>
  <SceneObject v-if="banks" :is-visible="cover > 0" :object="banks.sprite" />
</template>
