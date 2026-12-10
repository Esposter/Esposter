import PlantsScene from "#src/components/World/Plants/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms } from "genshin-engine";
import { BoxGeometry, DataTexture, Group, Vector3 } from "three";
import { describe, expect, test, vi } from "vitest";
import { h } from "vue";

describe("worldPlantsScene", () => {
  test("the plants' group attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(PlantsScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
        plants: [],
        rampTexture: new DataTexture(),
        surfaces: createWindriseSurfaces(),
        treeGeometryCache: {
          dispose: vi.fn<() => void>(),
          get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
        },
      }),
    );
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(groups).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
