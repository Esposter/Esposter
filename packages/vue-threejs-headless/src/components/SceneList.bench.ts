// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneObjectHost from "#src/components/SceneObjectHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { flushPromises, mount } from "@vue/test-utils";
import { Mesh } from "three/webgpu";
import { describe, test } from "vitest";
import { nextTick } from "vue";

// A scene with this many pieces in one repeated region, the list the pilot's gate reads
const INSTANCE_COUNT = 1000;
const ITERATIONS = 20;

// Each run mounts its own list over a fresh fake renderer and unmounts it, so no run reads another's pieces
const mountList = async (reverse: boolean) => {
  const renderer = createFakeRenderer();
  const entries = Array.from({ length: INSTANCE_COUNT }, (_value, index) => ({ key: `${index}`, object: new Mesh() }));
  const wrapper = mount(SceneObjectHost, {
    experimentalVapor: true,
    // oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: a test double is not a WebGPURenderer
    props: { createRenderer: () => renderer as unknown as WebGPURenderer, entries },
  });
  await flushPromises();
  if (reverse) {
    await wrapper.setProps({ entries: entries.toReversed() });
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
