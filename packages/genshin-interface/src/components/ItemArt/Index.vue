<script setup lang="ts">
import type { ItemArtRegion } from "#src/models/ItemArtRegion";

interface Props {
  // The regions the art is drawn from, one over another, each in the art's 100 unit square
  regions: readonly ItemArtRegion[];
}

defineProps<Props>();
</script>

<template>
  <!-- An item's art, filling the square its parent places it in and cut at that square's edges. It is hidden from a
    screen reader, since the item's name stands beside it -->
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path v-for="({ color, path }, index) of regions" :key="index" :d="path" :fill="color" />
  </svg>
</template>
