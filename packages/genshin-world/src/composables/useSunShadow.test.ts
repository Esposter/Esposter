import type { Locomotion } from "genshin-engine";
import type { SceneClock } from "vue-threejs-headless";

import { useSunShadow } from "#src/composables/useSunShadow";
import { BODY_SHADOW_CASCADES } from "#src/services/constants";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { stubSceneFrame } from "#src/services/shared/stubSceneFrame.test";
import { createSunLight } from "genshin-engine";
import { DirectionalLight, Object3D } from "three";
import { describe, expect, test, vi } from "vitest";
import { nextTick, ref } from "vue";

const readNeedsUpdate = (lights: ReturnType<typeof createSunLight>["cascadedShadowNode"]["lights"]) =>
  lights.map(({ shadow }) => shadow?.needsUpdate);

const { onBeforeRender } = vi.hoisted(() => ({ onBeforeRender: vi.fn<(callback: () => void) => void>() }));

vi.mock(import("vue-threejs-headless"), async (importOriginal) => ({
  ...(await importOriginal()),
  useSceneFrame: (callback: (clock: SceneClock) => void) => {
    stubSceneFrame(callback, onBeforeRender, () => undefined);
  },
}));

describe(useSunShadow, () => {
  // More cascades than the body reaches, so the body's nearest two are told apart from the rest
  const CASCADE_COUNT = 4;

  // The sun's own factory builds the node, and the test stands in only for what the renderer fills.
  // The node's lights are made when it is first built for a frame, which no test here does
  const setUp = () => {
    onBeforeRender.mockClear();
    const sunLight = createSunLight({
      cascadeCount: CASCADE_COUNT,
      cloudShadowSeed: 0,
      maxFar: 100,
      shadowMapSize: 256,
    });
    for (let index = 0; index < CASCADE_COUNT; index++) sunLight.cascadedShadowNode.lights.push(new DirectionalLight());
    const arrivals = ref<string[]>([]);
    const body = new Object3D();
    useSunShadow({
      enemyMap: new Map(),
      getArrivals: () => arrivals.value,
      getCharacterBody: () => body,
      getCharacterLocomotion: () => ({ capsuleHeight: 0 }) as Locomotion,
      sunLight,
    });
    return { arrivals, body, sunLight };
  };

  // Which cascades each of the frames that follow draws, to one past the last
  const readTurns = (lights: ReturnType<typeof createSunLight>["cascadedShadowNode"]["lights"]) =>
    Array.from({ length: CASCADE_COUNT + 1 }, () => {
      renderFrame(onBeforeRender);
      return readNeedsUpdate(lights);
    });
  const EACH_IN_TURN = [
    [true, false, false, false],
    [false, true, false, false],
    [false, false, true, false],
    [false, false, false, true],
    [false, false, false, false],
  ];

  test("an idle frame leaves no cascade to be drawn", () => {
    expect.hasAssertions();

    const { sunLight } = setUp();
    readTurns(sunLight.cascadedShadowNode.lights);
    renderFrame(onBeforeRender);

    expect(readNeedsUpdate(sunLight.cascadedShadowNode.lights)).toStrictEqual([false, false, false, false]);
  });

  test("a turned sun is drawn by one cascade a frame until every one has turned", () => {
    expect.hasAssertions();

    const { sunLight } = setUp();
    readTurns(sunLight.cascadedShadowNode.lights);
    sunLight.light.position.set(1, 1, 0);

    expect(readTurns(sunLight.cascadedShadowNode.lights)).toStrictEqual(EACH_IN_TURN);
  });

  test("an arrival under a still sun is drawn by one cascade a frame until every one holds it", async () => {
    expect.hasAssertions();

    const { arrivals, sunLight } = setUp();
    readTurns(sunLight.cascadedShadowNode.lights);
    arrivals.value = [""];
    await nextTick();

    expect(readTurns(sunLight.cascadedShadowNode.lights)).toStrictEqual(EACH_IN_TURN);
  });

  test("a step of the body draws only the nearest cascades the body reaches", () => {
    expect.hasAssertions();

    const { body, sunLight } = setUp();
    readTurns(sunLight.cascadedShadowNode.lights);
    body.position.x = 1;
    renderFrame(onBeforeRender);

    expect(readNeedsUpdate(sunLight.cascadedShadowNode.lights)).toStrictEqual(
      Array.from({ length: CASCADE_COUNT }, (_value, index) => index < BODY_SHADOW_CASCADES),
    );
  });
});
