import SplashScene from "#src/components/Fishing/Scene/Splash/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("fishingSplashScene", () => {
  test("the splash attaches its mesh to the canvas's scene at the lure and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(SplashScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        lure: { x: 0, z: 0 },
        splash: { age: 0 },
      }),
    );

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
