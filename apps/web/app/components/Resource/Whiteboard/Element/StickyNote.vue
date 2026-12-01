<script setup lang="ts">
import type { StickyNoteElement } from "vue-block-editor-headless";

import { getBoundsCorners, toClosedSketchedPathData } from "vue-block-editor-headless";

interface Props {
  stickyNote: StickyNoteElement;
}

const { stickyNote } = defineProps<Props>();
const box = computed(() =>
  toClosedSketchedPathData(getBoundsCorners(stickyNote), stickyNote.id, stickyNote.sketchLevel),
);
</script>

<template>
  <ResourceWhiteboardElementOutline :d="box" :element="stickyNote" :fill="stickyNote.fill" />
</template>
