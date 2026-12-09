import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { SceneContext } from "#src/models/SceneContext";
import type { FakeRenderer } from "#src/services/createFakeRenderer.test";
import type { VueWrapper } from "@vue/test-utils";
import type { WebGPURenderer } from "three/webgpu";
import type { VNodeChild } from "vue";

import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { mount } from "@vue/test-utils";
import { describe } from "vitest";
import { defineComponent, h, useTemplateRef } from "vue";

// A host that calls useSceneCanvas in its setup and mounts its pieces under v-if="isReady", as a real host does
export const mountSceneHost = (
  renderer: FakeRenderer,
  options: Pick<SceneCanvasOptions, "onError" | "onReady" | "pixelRatio" | "renderMode">,
  pieces: () => VNodeChild = () => null,
  onContext?: (context: SceneContext) => void,
): VueWrapper => {
  const Host = defineComponent({
    setup() {
      const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
      const context = useSceneCanvas(canvas, {
        ...options,
        createRenderer: () => renderer as unknown as WebGPURenderer,
      });
      onContext?.(context);
      return () => h("div", [h("canvas", { ref: "canvas" }), context.isReady.value ? pieces() : null]);
    },
  });
  return mount(Host);
};

describe.todo("mountSceneHost");
