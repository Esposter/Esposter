// @vitest-environment happy-dom
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/composables/SceneCanvasComposableHostFixture.vue";
import SceneGroupPiece from "#src/composables/SceneGroupPieceFixture.vue";
import ScenePiece from "#src/composables/ScenePieceFixture.vue";
import { useSceneGroup } from "#src/composables/useSceneGroup";
import { useSceneObject } from "#src/composables/useSceneObject";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { Group, Mesh } from "three/webgpu";
import { describe, expect, test, vi } from "vitest";

describe(useSceneGroup, () => {
  test("a group piece provides itself as the parent of the pieces beneath it", async () => {
    expect.hasAssertions();

    const group = new Group();
    const mesh = new Mesh();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: SceneGroupPiece,
            key: "group",
            props: {
              group,
              pieces: [
                {
                  component: ScenePiece,
                  key: "mesh",
                  props: {
                    run: () => {
                      useSceneObject(mesh);
                    },
                  },
                },
              ],
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(group.parent).not.toBeNull();
    expect(mesh.parent).toBe(group);
  });
});
