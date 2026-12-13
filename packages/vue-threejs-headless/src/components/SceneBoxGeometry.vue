<script setup lang="ts">
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { BoxGeometry, BufferGeometry } from "three/webgpu";
import { onScopeDispose, watch } from "vue";

// The box the mesh above it draws. A changed size rebuilds it, and the box it replaces is released at once
interface Props {
  depth?: number | undefined;
  height?: number | undefined;
  width?: number | undefined;
}

const { depth, height, width } = defineProps<Props>();
const { own } = useSceneOwned();
const mesh = injectSceneMesh();
// The empty geometry the mesh is left with when the box unmounts. It draws nothing, and the piece owns it
const emptyGeometry = own(new BufferGeometry());
let geometry = new BoxGeometry(width, height, depth);
mesh.geometry = geometry;
// Disposes the box the piece holds when it unmounts, which is the one it last built
own({
  dispose: () => {
    geometry.dispose();
  },
});
watch([() => width, () => height, () => depth], () => {
  geometry.dispose();
  geometry = new BoxGeometry(width, height, depth);
  mesh.geometry = geometry;
});
// The mesh is left with the empty geometry rather than the box disposed here
onScopeDispose(() => {
  mesh.geometry = emptyGeometry;
});
</script>

<template></template>
