import type { ArrivalWork } from "#src/models/world/ArrivalWork";
import type { PerspectiveCamera } from "three";
import type { SceneClock } from "vue-threejs-headless";

import { useArrivalQueue } from "#src/composables/world/windrise/useArrivalQueue";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { stubSceneFrame } from "#src/services/shared/stubSceneFrame.test";
import { describe, expect, test, vi } from "vitest";
import { ref } from "vue";

const { onBeforeRender } = vi.hoisted(() => ({ onBeforeRender: vi.fn<(callback: () => void) => void>() }));

vi.mock(import("vue-threejs-headless"), async (importOriginal) => ({
  ...(await importOriginal()),
  useSceneFrame: (callback: (clock: SceneClock) => void) => {
    stubSceneFrame(callback, onBeforeRender, () => ({}) as PerspectiveCamera);
  },
}));

describe(useArrivalQueue, () => {
  test("a region's work is done at once until the world is shown, and a piece a frame in its order from then on, a frame of none after each", () => {
    expect.hasAssertions();

    const isWorldReady = ref(false);
    const done: string[] = [];
    // A work of two pieces
    const createWork = (name: string): ArrivalWork => {
      let pieceCount = 0;
      return () => {
        done.push(name);
        pieceCount++;
        return pieceCount < 2;
      };
    };
    const { arrivalQueue, isArrivalSettled } = useArrivalQueue(isWorldReady);
    arrivalQueue.add(createWork("a"));
    const doneAtOnce = [...done];
    done.length = 0;
    isWorldReady.value = true;
    arrivalQueue.add(createWork("b"));
    arrivalQueue.add(createWork("c"));
    const frames = [1, 2, 3, 4, 5, 6, 7].map(() => {
      done.length = 0;
      renderFrame(onBeforeRender);
      return { done: [...done], isSettled: isArrivalSettled.value };
    });

    expect(doneAtOnce).toStrictEqual(["a", "a"]);
    expect(frames).toStrictEqual([
      { done: ["b"], isSettled: false },
      { done: ["b"], isSettled: false },
      { done: [], isSettled: false },
      { done: ["c"], isSettled: false },
      { done: ["c"], isSettled: false },
      { done: [], isSettled: false },
      { done: [], isSettled: true },
    ]);
  });
});
