<script setup lang="ts">
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyKind } from "#src/models/enemy/EnemyKind";
import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { SightNameTag } from "#src/models/sight/SightNameTag";
import type { Camera, Vector3 } from "three";

import { selectSightNameTags } from "#src/services/enemy/selectSightNameTags";
import { useRafFn } from "@vueuse/core";
import { shallowRef } from "vue";

interface Props {
  elementalSight: ElementalSight;
  // The kinds the world places by their id, whose text ids an enemy's name is read by
  enemyKindMap: ReadonlyMap<number, EnemyKind>;
  // The enemies in the world by their spawn key, whose names the sight shows once they lie within its reach
  enemyMap: Map<string, Enemy>;
  // The camera the world is drawn through, none until the canvas has one
  getCamera: () => Camera | undefined;
  // The world's ground at a point in its own coordinates, which each enemy stands on
  getGroundHeight: (x: number, z: number) => number;
  // The game's names by text id in the reader's language, which an enemy's name is read from once they arrive
  nameText?: Readonly<Record<string, string>> | undefined;
  // The world coordinate the scene's origin stands on, taken off each enemy's place before it is projected through the
  // Camera
  origin: Vector3;
}

const { elementalSight, enemyKindMap, enemyMap, getCamera, getGroundHeight, nameText, origin } = defineProps<Props>();
const nameTags = shallowRef<SightNameTag[]>([]);
// The tags are handed on only when there are some or there were, so a sight that is off re-renders nothing
useRafFn(() => {
  const camera = getCamera();
  if (!camera || !elementalSight.isOn) {
    if (nameTags.value.length > 0) nameTags.value = [];
    return;
  }
  nameTags.value = selectSightNameTags(
    elementalSight,
    enemyMap,
    enemyKindMap,
    nameText,
    camera,
    getGroundHeight,
    origin,
  );
});
</script>

<template>
  <div class="sight-name-tags">
    <div
      v-for="{ key, left, name, top } in nameTags"
      :key
      class="sight-name-tag"
      :style="{ left: `${left}%`, top: `${top}%` }"
    >
      {{ name }}
    </div>
  </div>
</template>

<style scoped>
/* The tags float over the world, so they never take a press the world would have had */
.sight-name-tags {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* Provisional: the tag's type size and its lift above the enemy's head,
until the Elemental Sight clip in the roadmap's References sought list measures them */
.sight-name-tag {
  position: absolute;
  transform: translate(-50%, -100%);
  color: #fff;
  font-size: 0.875rem;
  text-shadow: 0 0 0.25rem #000;
  white-space: nowrap;
}
</style>
