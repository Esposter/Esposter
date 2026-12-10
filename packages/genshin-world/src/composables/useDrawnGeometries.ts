import type { BufferGeometry, Material } from "three";
import type { ComputedRef } from "vue";

import { Mesh } from "three";
import { computed, onUnmounted, watch } from "vue";

interface Disposable {
  dispose: () => void;
}
// The geometries on screen, which the watch frees as a change drops them, and teardown frees the rest
// Kept by hand, not read from the computed, which a region changed in the same flush leaves dirty
// Reading it would build geometries only to free them
export const useDrawnGeometries = <T extends Disposable>(geometries: ComputedRef<readonly T[]>) => {
  let drawnGeometries = geometries.value;

  watch(geometries, (nextGeometries, oldGeometries) => {
    for (const geometry of oldGeometries) geometry.dispose();
    drawnGeometries = nextGeometries;
  });
  onUnmounted(() => {
    for (const geometry of drawnGeometries) geometry.dispose();
  });
};
// One mesh a geometry, all of the one material, rebuilt with its geometry so a geometry that leaves takes its mesh too
export const useDrawnMeshes = (geometries: ComputedRef<readonly BufferGeometry[]>, material: Material) =>
  computed(() => geometries.value.map((geometry) => new Mesh(geometry, material)));
