import type { Locomotion } from "genshin-engine";

import { useSunShadow } from "#src/composables/useSunShadow";
import { BODY_SHADOW_CASCADES } from "#src/services/constants";
import { createWorldFrame } from "#src/services/shared/createWorldFrame.test";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { createSunLight } from "genshin-engine";
import { DirectionalLight, Object3D, PerspectiveCamera } from "three";
import { describe, expect, test, vi } from "vitest";

const readNeedsUpdate = (lights: ReturnType<typeof createSunLight>["cascadedShadowNode"]["lights"]) =>
  lights.map(({ shadow }) => shadow?.needsUpdate);

describe(useSunShadow, () => {
  // More cascades than the body reaches, so the body's nearest two are told apart from the rest
  const CASCADE_COUNT = 4;

  // The sun's own factory builds the node, and the test stands in only for what the renderer fills.
  // The node's lights are made when it is first built for a frame, which no test here does
  const setUp = () => {
    const onBeforeRender = vi.fn<(callback: () => void) => void>();
    const onFrame = createWorldFrame(onBeforeRender, { value: new PerspectiveCamera() });
    const sunLight = createSunLight({ cascadeCount: CASCADE_COUNT, maxFar: 100, shadowMapSize: 256 });
    for (let index = 0; index < CASCADE_COUNT; index++) sunLight.cascadedShadowNode.lights.push(new DirectionalLight());
    const body = new Object3D();
    useSunShadow({
      enemyMap: new Map(),
      getCharacterBody: () => body,
      getCharacterLocomotion: () => ({ capsuleHeight: 0 }) as Locomotion,
      onFrame,
      sunLight,
    });
    return { body, onBeforeRender, sunLight };
  };

  test("an idle frame leaves no cascade to be drawn", () => {
    expect.hasAssertions();

    const { onBeforeRender, sunLight } = setUp();
    renderFrame(onBeforeRender);
    renderFrame(onBeforeRender);

    expect(readNeedsUpdate(sunLight.cascadedShadowNode.lights)).toStrictEqual([false, false, false, false]);
  });

  test("a turned sun draws every cascade", () => {
    expect.hasAssertions();

    const { onBeforeRender, sunLight } = setUp();
    renderFrame(onBeforeRender);
    renderFrame(onBeforeRender);
    sunLight.light.position.set(1, 1, 0);
    renderFrame(onBeforeRender);

    expect(readNeedsUpdate(sunLight.cascadedShadowNode.lights)).toStrictEqual([true, true, true, true]);
  });

  test("a step of the body draws only the nearest cascades the body reaches", () => {
    expect.hasAssertions();

    const { body, onBeforeRender, sunLight } = setUp();
    renderFrame(onBeforeRender);
    renderFrame(onBeforeRender);
    body.position.x = 1;
    renderFrame(onBeforeRender);

    expect(readNeedsUpdate(sunLight.cascadedShadowNode.lights)).toStrictEqual(
      Array.from({ length: CASCADE_COUNT }, (_value, index) => index < BODY_SHADOW_CASCADES),
    );
  });
});
