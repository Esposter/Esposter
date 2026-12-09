import type { ComputedRef } from "vue";

import { onUnmounted, watch } from "vue";

interface Disposable {
  dispose: () => void;
}
// The geometries on screen, which the computed that built them frees as it drops them, and teardown frees the rest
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
