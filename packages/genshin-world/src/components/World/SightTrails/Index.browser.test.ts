import SightTrailsScene from "#src/components/World/SightTrails/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { Mesh, Scene } from "three";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";
import { ScenePerspectiveCamera } from "vue-threejs-headless";

describe("worldSightTrailsScene", () => {
  test("the trails draw into the sight scene they are given, not the canvas's, and leave it when they unmount", async () => {
    expect.hasAssertions();

    const sightScene = new Scene();
    const { scene: canvasScene, screen } = await mountScene(
      h(ScenePerspectiveCamera),
      h(SightTrailsScene, { ends: [], getGroundHeight: () => 0, sightScene }),
    );
    const [trails] = sightScene.children;
    assert.instanceOf(trails, Mesh);

    expect(sightScene.children).toHaveLength(1);
    expect(canvasScene.getObjectById(trails.id)).toBeUndefined();

    await screen.unmount();

    expect(sightScene.children).toHaveLength(0);
  });
});
