<script setup lang="ts">
import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import WeaponScene from "#src/components/Weapon/Scene/Index.vue";
import { ARCHIVE_WEAPON_LENGTH_SHARE, ARCHIVE_WEAPON_MIRROR_DROP_SHARE } from "#src/services/archive/constants";
import { readWeaponShape } from "#src/services/weapon/readWeaponShape";
import { getResultAsync } from "@esposter/shared";
import { shallowRef } from "vue";

interface Props {
  // Where the host serves the game's published data, which the weapon's shape is read from
  gameDataBaseUrl: string;
  // The picked weapon, read once: the screen mounts another for another pick
  weaponId: number;
}

const { gameDataBaseUrl, weaponId } = defineProps<Props>();
const emit = defineEmits<{ ready: [] }>();
const weaponShape = shallowRef<WeaponShape>();
// A weapon with no fitted shape, or one that fails to read, leaves the frame bare
getResultAsync(() => readWeaponShape(gameDataBaseUrl, weaponId)).match(
  (shape) => {
    weaponShape.value = shape;
    if (!shape) emit("ready");
  },
  (error) => {
    console.error(error);
    emit("ready");
  },
);
</script>

<template>
  <!-- The picked weapon large at the Archive's right, hung over the floor that mirrors it -->
  <WeaponScene
    v-if="weaponShape"
    class="picked-weapon"
    :length-share="ARCHIVE_WEAPON_LENGTH_SHARE"
    :mirror-drop-share="ARCHIVE_WEAPON_MIRROR_DROP_SHARE"
    :weapon-shape
    @ready="emit('ready')"
  />
</template>

<style scoped>
/* The frame's full height, reaching as far to either side of the weapon's middle as the frame's right edge stands from
   it. What the floor mirrors is drawn over the sky at the share of its colour the still shows, less the deeper it lies */
.picked-weapon {
  top: 0;
  left: calc(var(--unit) * 760);
  width: calc(var(--unit) * 1160);
  height: calc(var(--unit) * 1080);
  mask-image: linear-gradient(
    #000 calc(var(--unit) * 868),
    rgb(0 0 0 / 62%) calc(var(--unit) * 868),
    rgb(0 0 0 / 50%)
  );
}
</style>
