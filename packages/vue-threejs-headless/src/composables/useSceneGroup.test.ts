// @vitest-environment happy-dom
import { useSceneGroup } from "#src/composables/useSceneGroup";
import { useSceneObject } from "#src/composables/useSceneObject";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { Group, Mesh } from "three/webgpu";
import { describe, expect, test, vi } from "vitest";
import { defineComponent, h } from "vue";

describe(useSceneGroup, () => {
  test("a group piece provides itself as the parent of the pieces beneath it", async () => {
    expect.hasAssertions();

    const group = new Group();
    const mesh = new Mesh();
    const GroupPiece = defineComponent({
      render: () => null,
      setup(_props, { slots }) {
        useSceneGroup(group);
        return () => slots.default?.();
      },
    });
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h(GroupPiece, null, {
          default: () =>
            h(
              createScenePiece(() => {
                useSceneObject(mesh);
              }),
            ),
        }),
    );
    await flushPromises();

    expect(group.parent).not.toBeNull();
    expect(mesh.parent).toBe(group);
  });
});
