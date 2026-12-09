<script setup lang="ts">
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { ownSceneResources } from "#src/internal/services/ownSceneResources";
import { BoxGeometry, BufferGeometry } from "three/webgpu";
import { onScopeDispose } from "vue";

// The box the mesh above it draws. Its size is read when the piece mounts: a new size is a new key
interface Props {
  depth?: number;
  height?: number;
  width?: number;
}

const props = defineProps<Props>();
const mesh = injectSceneMesh();
const geometry = new BoxGeometry(props.width, props.height, props.depth);
mesh.geometry = geometry;
ownSceneResources([geometry]);
// The mesh is left with an empty geometry, which draws nothing, rather than the one disposed here
onScopeDispose(() => {
  mesh.geometry = new BufferGeometry();
});
</script>

<template></template>
