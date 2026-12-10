import type { WorldFrame } from "#src/models/world/WorldFrame";
import type { GameClock, SkyKeyframe, SkyTargets, WindUniforms } from "genshin-engine";
import type { Scene } from "three";

import { CLOUD_DRIFT_PER_WIND } from "#src/services/constants";
import {
  advanceGameClock,
  applySkyState,
  createSkyGradientTexture,
  createSkyNode,
  createSkyState,
  DEFAULT_SKY_GRADIENT,
  GAME_MINUTES_PER_SECOND,
  sampleSkyState,
} from "genshin-engine";
import { onUnmounted } from "vue";

interface SkyOptions {
  // Whether the clock stands still this frame, as a tool holding the witness's clock asks, so one view draws one frame
  checkIsHeld?: () => boolean;
  // Registers the clock's frame, which steps the day on by each frame's time
  onFrame: WorldFrame;
  // The scene the sky is the background of
  scene: Scene;
  skyKeyframes: readonly SkyKeyframe[];
  skyTargets: SkyTargets;
  startMinutes: number;
  tilt: number;
  windUniforms: WindUniforms;
}
// The sky as the scene's background, and the game's clock running under it: every frame the day moves on by the
// Frame's time, the keyframes are sampled at the new minute, and the result is written into everything the sky
// Lights, and the clouds drift with the wind. The clock is handed back for the tuning panel and the clock control to
// Set
export const useSky = ({
  checkIsHeld,
  onFrame,
  scene,
  skyKeyframes,
  skyTargets,
  startMinutes,
  tilt,
  windUniforms,
}: SkyOptions): GameClock => {
  const gameClock: GameClock = { minutes: startMinutes, minutesPerSecond: GAME_MINUTES_PER_SECOND };
  const skyState = createSkyState();
  const { cloudDrift } = skyTargets.skyUniforms;
  const writeSky = () => {
    sampleSkyState(skyKeyframes, gameClock.minutes, tilt, skyState);
    applySkyState(skyState, skyTargets);
  };
  // A region's sky has no gradient of its own, so it falls from its horizon's colour to its zenith's in a smoothstep
  const gradient = createSkyGradientTexture(DEFAULT_SKY_GRADIENT);
  scene.backgroundNode = createSkyNode(skyTargets.skyUniforms, gradient);
  writeSky();

  onFrame(({ delta: frameDelta }) => {
    const delta = checkIsHeld?.() ? 0 : frameDelta;
    advanceGameClock(gameClock, delta);
    cloudDrift.value.addScaledVector(
      windUniforms.direction.value,
      windUniforms.strength.value * CLOUD_DRIFT_PER_WIND * delta,
    );
    writeSky();
  });

  onUnmounted(() => {
    scene.backgroundNode = null;
    gradient.dispose();
  });

  return gameClock;
};
