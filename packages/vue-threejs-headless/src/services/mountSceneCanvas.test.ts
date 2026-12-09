import type { FakeRenderer } from "#src/services/createFakeRenderer.test";
import type { WebGPURenderer } from "three/webgpu";
import type { VNodeChild } from "vue";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { mount } from "@vue/test-utils";
import { describe } from "vitest";

// A SceneCanvas over a fake renderer, drawn manually, with the pieces given as its default slot
export const mountSceneCanvas = (renderer: FakeRenderer, pieces: () => VNodeChild) =>
  mount(SceneCanvas, {
    props: { createRenderer: () => renderer as unknown as WebGPURenderer, renderMode: SceneRenderMode.Manual },
    slots: { default: pieces },
  });

describe.todo("mountSceneCanvas");
