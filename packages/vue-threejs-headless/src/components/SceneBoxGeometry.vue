<script setup lang="ts">
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { BoxGeometry } from "three/webgpu";
import { onScopeDispose } from "vue";

// The box the mesh above it draws. Its size is read when the piece mounts: a new size is a new key
interface Props {
  depth?: number;
  height?: number;
  width?: number;
}

const props = defineProps<Props>();
const geometry = new BoxGeometry(props.width, props.height, props.depth);
injectSceneMesh().geometry = geometry;
onScopeDispose(() => {
  geometry.dispose();
});
</script>

<template></template>
