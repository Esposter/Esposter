// @vitest-environment happy-dom
import type { SceneClock } from "#src/models/SceneClock";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneFrameDrawn } from "#src/composables/useSceneFrameDrawn";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { describe, expect, test, vi } from "vitest";
import { h } from "vue";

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
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrameDrawn(drawn);
          }),
        ),
      ]),
    );
    await flushPromises();
    calls.length = 0;

    renderer.tick(0);

    expect(calls).toStrictEqual(["draw", "drawn"]);
  });
});
