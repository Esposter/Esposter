// @vitest-environment happy-dom
import type { SceneClock } from "#src/models/SceneClock";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/composables/SceneCanvasComposableHostFixture.vue";
import ScenePiece from "#src/composables/ScenePieceFixture.vue";
import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneFrameDrawn } from "#src/composables/useSceneFrameDrawn";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { describe, expect, test, vi } from "vitest";

describe(useSceneFrameDrawn, () => {
  test("after-draw callbacks run after the draw of the same frame", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const calls: string[] = [];
    renderer.render.mockImplementation(() => {
      calls.push("draw");
    });
    const drawn = vi.fn<(clock: SceneClock) => void>(() => {
      calls.push("drawn");
    });
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "camera",
            props: {
              run: () => {
                useSceneCamera(new PerspectiveCamera());
              },
            },
          },
          {
            component: ScenePiece,
            key: "drawn",
            props: {
              run: () => {
                useSceneFrameDrawn(drawn);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    calls.length = 0;

    renderer.tick();

    expect(calls).toStrictEqual(["draw", "drawn"]);
  });
});
