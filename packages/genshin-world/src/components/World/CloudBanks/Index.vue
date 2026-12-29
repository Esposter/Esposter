<script setup lang="ts">
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { CloudPlacement, SkyUniforms } from "genshin-engine";

import { CLOUD_BANK_OPTIONS } from "#src/services/constants";
import { createLoginCloudAtlas } from "#src/services/login/cloud/createLoginCloudAtlas";
import { CLOUD_BANK_STAND_IN } from "#src/services/world/constants";
import { watchImmediate } from "@vueuse/core";
import { createCloudBandSprite, placeCloudBand } from "genshin-engine";
import { shallowRef } from "vue";
import { SceneObject, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

type CloudBank = NonNullable<LoadedRegion["cloudBank"]>;

interface Props {
  // The share of the banks' clouds drawn
  cover: number;
  // Whether the world is shown. Until it is, a bank of no size is drawn, whose drawing builds the program every bank is
  // Drawn by, so the first region to arrive never waits on it
  isWorldReady: boolean;
  // The regions in reach, one of whose painted clouds the banks are drawn from
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  skyUniforms: SkyUniforms;
}

const { cover, regionDataMap, skyUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
const createBanks = ({ aspect, sprites }: CloudBank, placements: readonly CloudPlacement[]) =>
  own(
    createCloudBandSprite(
      own(createLoginCloudAtlas({ aspect, sprites })),
      placements,
      { aspect, isBehindLand: true, spriteCount: sprites.length },
      skyUniforms,
    ),
  );
const standInBanks = createBanks(CLOUD_BANK_STAND_IN, [{ position: [0, 0, 0], spriteIndex: 0, width: 0 }]);
// The banks along the horizon, made once as the first region that draws any comes in reach and kept after, since every
// Region's are of the same painted clouds
const banks = shallowRef<ReturnType<typeof createBanks>>();
watchImmediate(
  () => Array.from(regionDataMap.values(), ({ cloudBank }) => cloudBank).find(Boolean),
  (cloudBank) => {
    if (cloudBank && !banks.value)
      banks.value = createBanks(cloudBank, placeCloudBand(CLOUD_BANK_OPTIONS, cloudBank.sprites.length));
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
  <SceneObject :is-visible="!isWorldReady" :object="standInBanks.sprite" />
  <SceneObject v-if="banks" :is-visible="cover > 0" :object="banks.sprite" />
</template>
