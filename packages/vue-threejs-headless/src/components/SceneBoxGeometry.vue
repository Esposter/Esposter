<script setup lang="ts">
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { BoxGeometry } from "three/webgpu";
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
let geometry = new BoxGeometry(width, height, depth);
// The geometry the mesh held before the box, which it is given back once the box unmounts
const previousGeometry = mesh.geometry;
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
// The mesh is given back the geometry it held before, unless the parent has since handed it another
onScopeDispose(() => {
  if (mesh.geometry === geometry) mesh.geometry = previousGeometry;
});
</script>

<template></template>
