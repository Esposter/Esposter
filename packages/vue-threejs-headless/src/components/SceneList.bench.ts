// @vitest-environment happy-dom
import SceneObject from "#src/components/SceneObject.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { flushPromises } from "@vue/test-utils";
import { Mesh } from "three/webgpu";
import { describe, test } from "vitest";
import { h, nextTick, shallowRef } from "vue";

// A scene with this many pieces in one repeated region, the list the pilot's gate reads
const INSTANCE_COUNT = 1000;
const ITERATIONS = 20;

// Each run mounts its own list over a fresh fake renderer and unmounts it, so no run reads another's pieces
const mountList = async (reverse: boolean) => {
  const entries = shallowRef(Array.from({ length: INSTANCE_COUNT }, (_value, key) => ({ key, object: new Mesh() })));
  const wrapper = mountSceneCanvas(createFakeRenderer(), () => [
    h(ScenePerspectiveCamera),
    ...entries.value.map(({ key, object }) => h(SceneObject, { key, object })),
  ]);
  await flushPromises();
  if (reverse) {
    entries.value = entries.value.toReversed();
    await nextTick();
    await flushPromises();
  }
  wrapper.unmount();
};

describe("sceneObject", () => {
  test("a list of 1,000 scene pieces", async ({ bench }) => {
    await bench.compare(
      bench("mount 1,000 pieces", async () => {
        await mountList(false);
      }),
      bench("mount 1,000 pieces, then reverse them", async () => {
        await mountList(true);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: ITERATIONS },
    );
  });
});
