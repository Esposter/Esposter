import type { ComputedRef } from "vue";

import { watch } from "vue";
import { useSceneOwned } from "vue-threejs-headless";

interface Disposable {
  dispose: () => void;
}
// The geometries on screen. The watch frees the ones a change drops, and the piece's owner frees the rest when the
// Piece's scope ends. Kept by hand, not read from the computed, which a region changed in the same flush leaves dirty
// Reading it would build geometries only to free them
export const useDrawnGeometries = <T extends Disposable>(geometries: ComputedRef<readonly T[]>) => {
  const { own } = useSceneOwned();
  let drawnGeometries = geometries.value;

  watch(geometries, (nextGeometries, oldGeometries) => {
    for (const geometry of oldGeometries) geometry.dispose();
    drawnGeometries = nextGeometries;
  });
  own({
    dispose: () => {
      for (const geometry of drawnGeometries) geometry.dispose();
    },
  });
};
