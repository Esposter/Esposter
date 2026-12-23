import { benchScene } from "#parity/benchScene";
import { createGenshinRenderer } from "genshin-engine";
import { PerspectiveCamera, Scene } from "three";
import { expect, test } from "vitest";

test("a scene benchmark keeps manual renderer counters under the caller's control", async ({ onTestFinished }) => {
  expect.hasAssertions();

  const renderer = createGenshinRenderer(document.createElement("canvas"), { honoursPowerPreference: false });
  await renderer.init();
  onTestFinished(() => renderer.dispose());
  renderer.info.autoReset = false;
  const result = await benchScene(
    { camera: new PerspectiveCamera(), occlusionRadius: 0, renderer, scene: new Scene() },
    3,
  );

  expect(result.intervals).toHaveLength(3);
  expect(renderer.info.autoReset).toBe(false);
});
