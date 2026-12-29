import type { SkyTargets } from "genshin-engine";
import type { SceneClock } from "vue-threejs-headless";

import { useSky } from "#src/composables/useSky";
import { RegionId } from "#src/models/shared/RegionId";
import { SNEZHNAYA_SKY } from "#src/services/snezhnaya/snezhnayaSky";
import { WINDRISE_SKY } from "#src/services/windrise/windriseSky";
import { takeOne } from "@esposter/shared";
import {
  createCloudShadowUniforms,
  createFogUniforms,
  createLightUniforms,
  createPostUniforms,
  createSkyUniforms,
  createUnderwaterFogState,
  createWaterUniforms,
  createWindUniforms,
  updateUnderwaterFog,
  WEATHER_TRANSITION_SECONDS,
} from "genshin-engine";
import { DirectionalLight, HemisphereLight, Scene, Vector3 } from "three";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";
import { effectScope, nextTick, ref } from "vue";

const { useSceneFrame } = vi.hoisted(() => ({
  useSceneFrame: vi.fn<(callback: (clock: SceneClock) => void) => void>(),
}));

vi.mock(import("vue-threejs-headless"), async (importOriginal) => ({ ...(await importOriginal()), useSceneFrame }));

// Runs every frame the sky registered, the given time after the last
const step = (delta: number) => {
  for (const [callback] of useSceneFrame.mock.calls) callback({ camera: undefined, delta, elapsed: 0 });
};
// The sky mounted in a region, its clock held so a frame moves no hour on
const setUp = (startRegionId: "" | RegionId) => {
  const regionId = ref<"" | RegionId>(startRegionId);
  const subareaId = ref("");
  const origin = new Vector3();
  const cloudShadowUniforms = createCloudShadowUniforms();
  const skyTargets: SkyTargets = {
    cloudShadowUniforms,
    fogUniforms: createFogUniforms(),
    hemisphere: new HemisphereLight(),
    light: new DirectionalLight(),
    lightDistance: 1,
    lightUniforms: createLightUniforms(),
    postUniforms: createPostUniforms(),
    skyUniforms: createSkyUniforms(),
  };
  const sky = effectScope().run(() =>
    useSky({
      checkIsHeld: () => true,
      getRegionId: () => regionId.value,
      getSubareaId: () => subareaId.value,
      origin,
      scene: new Scene(),
      skyTargets,
      startMinutes: 0,
      windUniforms: createWindUniforms(),
    }),
  );
  return { cloudShadowUniforms, origin, regionId, sky, skyTargets, subareaId };
};

describe(useSky, () => {
  beforeEach(() => {
    useSceneFrame.mockClear();
  });

  test("sets the first region's haze at once", async () => {
    expect.hasAssertions();

    const { regionId, sky } = setUp("");
    regionId.value = RegionId.Snezhnaya;
    await nextTick();

    expect(sky?.fogDensity.value).toBe(SNEZHNAYA_SKY.settings.fogDensity);
  });

  test("blends another region's haze in over the time a weather takes to change", async () => {
    expect.hasAssertions();

    const { regionId, skyTargets } = setUp(RegionId.Mondstadt);
    const { baseHeight, startDistance } = skyTargets.fogUniforms;
    regionId.value = RegionId.Snezhnaya;
    await nextTick();
    const startDistances = [startDistance.value];
    for (let half = 0; half < 2; half++) {
      step(WEATHER_TRANSITION_SECONDS / 2);
      startDistances.push(startDistance.value);
    }

    expect(startDistances).toStrictEqual([
      WINDRISE_SKY.settings.fogStartDistance,
      (WINDRISE_SKY.settings.fogStartDistance + SNEZHNAYA_SKY.settings.fogStartDistance) / 2,
      SNEZHNAYA_SKY.settings.fogStartDistance,
    ]);
    expect(baseHeight.value).toBe(SNEZHNAYA_SKY.settings.fogBaseHeight);
  });

  test("surfacing restores a zero falloff reached during a dive", async () => {
    expect.hasAssertions();

    const { skyTargets, subareaId } = setUp(RegionId.Snezhnaya);
    const fog = skyTargets.fogUniforms;
    const water = createWaterUniforms();
    const state = createUnderwaterFogState();
    water.level.value = 0;
    updateUnderwaterFog(-1, water, fog, state);
    subareaId.value = "snezhnograd";
    await nextTick();
    step(WEATHER_TRANSITION_SECONDS);
    updateUnderwaterFog(-1, water, fog, state);
    step(0);
    updateUnderwaterFog(1, water, fog, state);

    expect(fog.heightFalloff.value).toBe(0);
    expect(fog.startDistance.value).toBe(SNEZHNAYA_SKY.subareaSkyMap?.snezhnograd?.settings.fogStartDistance);
  });

  test("the city's own light blends in at its edge", async () => {
    expect.hasAssertions();

    const citySky = SNEZHNAYA_SKY.subareaSkyMap?.snezhnograd;
    assert.exists(citySky);
    const [regionColor, cityColor] = [SNEZHNAYA_SKY, citySky].map(
      ({ keyframes }) => takeOne(keyframes).hemisphereSkyColor,
    );
    const { skyTargets, subareaId } = setUp(RegionId.Snezhnaya);
    const { color } = skyTargets.hemisphere;
    subareaId.value = "snezhnograd";
    await nextTick();
    step(0);
    const enteredColor = color.clone();
    step(WEATHER_TRANSITION_SECONDS);
    const insideColor = color.clone();
    subareaId.value = "";
    await nextTick();
    step(WEATHER_TRANSITION_SECONDS);

    expect(enteredColor).toStrictEqual(regionColor);
    expect(insideColor).toStrictEqual(cityColor);
    expect(color).toStrictEqual(regionColor);
  });

  test("the clouds of a region shade its ground, and their shade holds still as the scene's origin moves", () => {
    expect.hasAssertions();

    const { cloudShadowUniforms, origin, skyTargets } = setUp(RegionId.Snezhnaya);
    const { x, y } = cloudShadowUniforms.origin.value;
    origin.set(1, 0, 2);
    step(0);

    expect(cloudShadowUniforms.cover.value).toBe(SNEZHNAYA_SKY.settings.cloudShadowCover);
    expect(cloudShadowUniforms.lightDirection.value).toStrictEqual(skyTargets.lightUniforms.sunDirection.value);
    expect(cloudShadowUniforms.origin.value.toArray()).toStrictEqual([x + 1, y + 2]);
  });
});
