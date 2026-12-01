<script setup lang="ts">
import type { ShapeElement } from "vue-block-editor-headless";

import { toShapeOutlinePathData } from "vue-block-editor-headless";

interface Props {
  shape: ShapeElement;
}

const { shape } = defineProps<Props>();
const outline = computed(() => toShapeOutlinePathData(shape));
</script>

<template>
  <ResourceWhiteboardElementOutline :d="outline" :element="shape" :fill="shape.fill || 'none'" />
</template>
