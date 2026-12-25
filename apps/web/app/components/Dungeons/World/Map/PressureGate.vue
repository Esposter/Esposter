<script setup lang="ts">
import type { GridEngine, Position } from "grid-engine-headless";

import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { onUpdate, Rectangle } from "vue-phaserjs";

interface Props {
  engine: GridEngine;
  gate: Position;
  plate: Position;
}

const { engine, gate, plate } = defineProps<Props>();
const worldSceneStore = useWorldSceneStore();
const { tilemap } = storeToRefs(worldSceneStore);
const isClosed = ref(engine.checkIsGateClosed(gate));
const color = computed(() => (isClosed.value ? 0xf3b54d : 0x58e4be));
const depth = computed(() => tilemap.value.layers.length - 1);
const gateX = computed(() => (gate.x + 0.5) * tilemap.value.tileWidth);
const gateY = computed(() => (gate.y + 0.5) * tilemap.value.tileHeight);
const plateX = computed(() => (plate.x + 0.5) * tilemap.value.tileWidth);
const plateY = computed(() => (plate.y + 0.5) * tilemap.value.tileHeight);

onUpdate(() => {
  isClosed.value = engine.checkIsGateClosed(gate);
});
</script>

<template>
  <Rectangle
    immediate
    :configuration="
      { x: plateX, y: plateY, width: 48, height: 40, depth, fillColor: 0x382c32, strokeStyle: [4, color] }
    "
  />
  <Rectangle immediate :configuration="{ x: plateX, y: plateY, width: 24, height: 16, depth, fillColor: color }" />
  <Rectangle
    immediate
    :configuration="{
      x: gateX,
      y: gateY,
      width: 12,
      height: 48,
      depth,
      fillColor: 0x382c32,
      strokeStyle: [3, color],
      visible: isClosed,
    }"
  />
  <Rectangle
    v-for="side in [-1, 1]"
    :key="side"
    immediate
    :configuration="
      { x: gateX, y: gateY + side * 24, width: 26, height: 14, depth, fillColor: color, strokeStyle: [3, 0x382c32] }
    "
  />
</template>
