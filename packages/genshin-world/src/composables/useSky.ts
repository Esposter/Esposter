import type { RegionId } from "#src/models/shared/RegionId";
import type { GradeId } from "#src/models/world/GradeId";
import type { RegionSkySettings } from "#src/models/world/RegionSkySettings";
import type { GameClock, SkyTargets, WindUniforms } from "genshin-engine";
import type { Data3DTexture, Scene, Vector3 } from "three";

import { CLOUD_DRIFT_PER_WIND, CLOUD_SHADOW_OFFSET, SUN_PATH } from "#src/services/constants";
import { blendRegionSkySettings } from "#src/services/world/blendRegionSkySettings";
import { getRegionSky } from "#src/services/world/getRegionSky";
import {
  advanceGameClock,
  applyFallingLight,
  applySkyState,
  blendGradeLut,
  blendSkyState,
  computeGradeLut,
  createSkyGradientTexture,
  createSkyNode,
  createSkyState,
  DEFAULT_SKY_GRADIENT,
  DEFAULT_SKY_SHAPE,
  GAME_MINUTES_PER_SECOND,
  NEUTRAL_GRADE_OPTIONS,
  sampleSkyState,
  WEATHER_TRANSITION_SECONDS,
} from "genshin-engine";
import { Color, MathUtils } from "three";
import { onUnmounted, shallowRef, watch } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

interface SkyOptions {
  // Whether the clock stands still this frame, as a tool holding the witness's clock asks, so one view draws one frame
  checkIsHeld?: () => boolean;
  // The game's own grades the skies of the region the camera stands in are shown through, undefined until it has loaded
  getGradeLutMap: () => ReadonlyMap<GradeId, Uint8Array> | undefined;
  // The region whose sky is drawn, empty until it is known
  getRegionId: () => "" | RegionId;
  // The id of the subarea the camera stands in, which may have a sky of its own, and empty where it is in none
  getSubareaId: () => string;
  // The cube the post chain grades the frame through, which the sky's grade is written into
  gradeLutTexture: Data3DTexture;
  // The world's place the scene's origin stands on, which the clouds' shade over the ground is held to
  origin: Vector3;
  // The scene the sky is the background of
  scene: Scene;
  skyTargets: SkyTargets;
  startMinutes: number;
  windUniforms: WindUniforms;
}
// The region's sky as the scene's background, and the game's clock running under it: every frame the day moves on by
// The frame's time, the region's keyframes are sampled at the new minute, and the result is written into everything the
// Sky lights, and the clouds drift with the wind. Crossing into another region, or into a subarea with a sky of its
// Own, blends its sky, its haze and its grade in over the time a weather takes to change, from wherever they stood, and
// The first Region's is set at once. The clock is handed back for the clock control to set, with the region's clouds
// And haze, which its weather is raised over
export const useSky = ({
  checkIsHeld,
  getGradeLutMap,
  getRegionId,
  getSubareaId,
  gradeLutTexture,
  origin,
  scene,
  skyTargets,
  startMinutes,
  windUniforms,
}: SkyOptions) => {
  const gameClock: GameClock = { minutes: startMinutes, minutesPerSecond: GAME_MINUTES_PER_SECOND };
  const { cloudShadowUniforms, fogUniforms, skyUniforms } = skyTargets;
  const cloudDrift = skyUniforms.cloudDrift.value;
  let regionSky = getRegionSky(getRegionId(), getSubareaId());
  const settings: RegionSkySettings = { ...regionSky.settings };
  const shape = { ...DEFAULT_SKY_SHAPE };
  // A haze colour and a moon's glow of their own, so one sky's blend into the next's
  const skyState = { ...createSkyState(), fogColor: new Color(), moonGlowColor: new Color(), shape };
  const fromSettings: RegionSkySettings = { ...settings };
  const fromSkyState = { ...createSkyState(), fogColor: new Color(), moonGlowColor: new Color() };
  const cloudBankCover = shallowRef(settings.cloudBankCover);
  const cloudCoverage = shallowRef(settings.cloudCoverage);
  const fogDensity = shallowRef(settings.fogDensity);
  let transitionSeconds = WEATHER_TRANSITION_SECONDS;
  const neutralGradeLut = computeGradeLut(NEUTRAL_GRADE_OPTIONS);
  // The cube of the sky's grade, neutral where it names none or the game's own that it names has not arrived
  const getGradeLut = (): Uint8Array => {
    const { grade } = regionSky;
    if (!grade) return neutralGradeLut;
    return typeof grade === "string" ? (getGradeLutMap()?.get(grade) ?? neutralGradeLut) : computeGradeLut(grade);
  };
  let gradeLut = getGradeLut();
  let fromGradeLut = gradeLut;
  const writeSettings = (amount: number) => {
    blendGradeLut(fromGradeLut, gradeLut, amount, gradeLutTexture);
    blendRegionSkySettings(fromSettings, regionSky.settings, amount, settings);
    cloudBankCover.value = settings.cloudBankCover;
    cloudCoverage.value = settings.cloudCoverage;
    fogDensity.value = settings.fogDensity;
    if (cloudShadowUniforms) cloudShadowUniforms.cover.value = settings.cloudShadowCover;
    fogUniforms.baseHeight.value = settings.fogBaseHeight;
    shape.horizonBand = settings.horizonBand;
    shape.moonSize = settings.moonSize;
    skyUniforms.cloudOpacity.value = settings.cloudOpacity;
  };
  const writeSky = (delta: number) => {
    sampleSkyState(regionSky.keyframes, gameClock.minutes, SUN_PATH, skyState);
    if (transitionSeconds < WEATHER_TRANSITION_SECONDS) {
      transitionSeconds = Math.min(transitionSeconds + delta, WEATHER_TRANSITION_SECONDS);
      const amount = MathUtils.smoothstep(transitionSeconds, 0, WEATHER_TRANSITION_SECONDS);
      blendSkyState(fromSkyState, skyState, amount, skyState);
      writeSettings(amount);
    }
    // Water flattens the fog for a submerged frame. Supply the current profile even after a blend has settled.
    fogUniforms.heightFalloff.value = settings.fogHeightFalloff;
    fogUniforms.startDistance.value = settings.fogStartDistance;
    cloudShadowUniforms?.origin.value.set(origin.x + CLOUD_SHADOW_OFFSET.x, origin.z + CLOUD_SHADOW_OFFSET.z);
    applySkyState(skyState, skyTargets);
    applyFallingLight(skyState, skyTargets);
  };
  // A region's sky has no gradient of its own, so it falls from its horizon's colour to its zenith's in a smoothstep
  const gradient = createSkyGradientTexture(DEFAULT_SKY_GRADIENT);
  scene.backgroundNode = createSkyNode(skyUniforms, gradient);
  writeSettings(1);
  writeSky(0);
  watch([getRegionId, getSubareaId], ([regionId, subareaId], [previousRegionId]) => {
    const newRegionSky = getRegionSky(regionId, subareaId);
    if (newRegionSky === regionSky) return;
    regionSky = newRegionSky;
    gradeLut = getGradeLut();
    if (previousRegionId) {
      fromGradeLut = Uint8Array.from(gradeLutTexture.image.data ?? neutralGradeLut);
      Object.assign(fromSettings, settings);
      blendSkyState(skyState, skyState, 1, fromSkyState);
      transitionSeconds = 0;
    } else writeSettings(1);
  });
  // The grades arrive with the region's data, after its sky is drawn. One that arrives as its sky blends in is what the
  // Next frame blends to
  watch(getGradeLutMap, () => {
    gradeLut = getGradeLut();
    if (transitionSeconds >= WEATHER_TRANSITION_SECONDS) blendGradeLut(gradeLut, gradeLut, 1, gradeLutTexture);
  });
  // Registers the clock's frame, which steps the day on by each frame's time
  useSceneFrame(({ delta: frameDelta }) => {
    const delta = checkIsHeld?.() ? 0 : frameDelta;
    advanceGameClock(gameClock, delta);
    cloudDrift.addScaledVector(
      windUniforms.direction.value,
      windUniforms.strength.value * CLOUD_DRIFT_PER_WIND * delta,
    );
    writeSky(frameDelta);
  });

  onUnmounted(() => {
    scene.backgroundNode = null;
    gradient.dispose();
  });

  return { cloudBankCover, cloudCoverage, fogDensity, gameClock };
};
