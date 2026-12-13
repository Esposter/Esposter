import type { WebGPURenderer } from "three/webgpu";
import type { Component } from "vue";

import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { describe } from "vitest";

// Mounts a scene host on a fake renderer and waits for its first frame to settle. The renderer is handed back, which
// The host draws through, and so is the wrapper a test sets the host's props with
export const mountSceneHost = async (host: Component, props: Record<string, unknown>) => {
  const renderer = createFakeRenderer();
  const wrapper = mount(host, {
    experimentalVapor: true,
    props: { ...props, createRenderer: () => renderer as unknown as WebGPURenderer },
  });
  await flushPromises();

  return { renderer, wrapper };
};

describe.todo("mountSceneHost");
