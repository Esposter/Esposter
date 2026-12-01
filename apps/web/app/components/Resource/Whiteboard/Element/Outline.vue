<script setup lang="ts">
import type { PositionedElement } from "vue-block-editor-headless";

import { getElementStrokeAttributes } from "#src/services/whiteboard/palette/getElementStrokeAttributes";

interface Props {
  d: string;
  element: PositionedElement;
  fill: string;
}

const { element } = defineProps<Props>();
const attributes = computed(() => getElementStrokeAttributes(element));
</script>

<template>
  <g>
    <path
      :d
      :fill
      :stroke="attributes.stroke"
      :stroke-width="attributes.strokeWidth"
      :stroke-dasharray="attributes.strokeDasharray"
      :stroke-linecap="attributes.strokeLinecap"
    />
    <ResourceWhiteboardLabel :element />
  </g>
</template>
