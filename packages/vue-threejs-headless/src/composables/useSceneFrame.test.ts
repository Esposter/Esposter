// @vitest-environment happy-dom
import type { SceneClock } from "#src/models/SceneClock";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { describe, expect, test, vi } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe(useSceneFrame, () => {
  test("frame callbacks run in registration order before the draw, with one clock per frame", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const calls: string[] = [];
    renderer.render.mockImplementation(() => {
      calls.push("draw");
    });
    const clocks: SceneClock[][] = [[], []];
    const first = vi.fn<(clock: SceneClock) => void>((clock) => {
      calls.push("first");
      clocks[0]?.push(clock);
    });
    const second = vi.fn<(clock: SceneClock) => void>((clock) => {
      calls.push("second");
      clocks[1]?.push(clock);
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
            useSceneFrame(first);
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(second);
          }),
        ),
      ]),
    );
    await flushPromises();
    calls.length = 0;

    renderer.tick(0);
    renderer.tick(500);

    expect(calls).toStrictEqual(["first", "second", "draw", "first", "second", "draw"]);
    expect(clocks).toStrictEqual([
      [
        { delta: 0, elapsed: 0 },
        { delta: 0.5, elapsed: 0.5 },
      ],
      [
        { delta: 0, elapsed: 0 },
        { delta: 0.5, elapsed: 0.5 },
      ],
    ]);
  });

  test("a frame callback is removed when its scope ends", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const visible = shallowRef(true);
    const frame = vi.fn<(clock: SceneClock) => void>();
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        visible.value
          ? h(
              createScenePiece(() => {
                useSceneFrame(frame);
              }),
            )
          : null,
      ]),
    );
    await flushPromises();
    visible.value = false;
    await nextTick();

    renderer.tick(0);

    expect(frame).not.toHaveBeenCalled();
  });
});
