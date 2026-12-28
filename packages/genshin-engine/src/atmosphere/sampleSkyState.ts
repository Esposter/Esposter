import type { SkyKeyframe } from "#src/models/atmosphere/SkyKeyframe";
import type { SkyState } from "#src/models/atmosphere/SkyState";
import type { SunPath } from "#src/models/atmosphere/SunPath";

import { blendSkyState } from "#src/atmosphere/blendSkyState";
import { computeSunDirection } from "#src/atmosphere/computeSunDirection";
import { LEAST_LIGHT_HEIGHT } from "#src/atmosphere/constants";
import { MINUTES_PER_DAY } from "#src/clock/constants";

const LEAST_LIGHT_REACH = Math.sqrt(1 - LEAST_LIGHT_HEIGHT ** 2);
// The sky at a minute of the day, blended linearly between the keyframes either side of it and wrapping through
// Midnight from the last keyframe to the first. The keyframes are in order of their minutes. The sun lights the world
// From six to eighteen and the moon the rest, since a keyframe at each brings the light near none there, and the light
// Stands no lower than `LEAST_LIGHT_HEIGHT`, whatever its body does. Written into the state it is given, so a frame
// Allocates nothing
export const sampleSkyState = (
  skyKeyframes: readonly SkyKeyframe[],
  minutes: number,
  sunPath: SunPath,
  skyState: SkyState,
): SkyState => {
  // A loop rather than a search with a callback, which would allocate a closure every frame
  let nextIndex = 0;
  while (nextIndex < skyKeyframes.length && (skyKeyframes[nextIndex]?.minutes ?? 0) <= minutes) nextIndex++;
  if (nextIndex === skyKeyframes.length) nextIndex = 0;
  const previous = skyKeyframes.at(nextIndex - 1);
  const next = skyKeyframes[nextIndex];
  if (!previous || !next) return skyState;
  const span = (next.minutes - previous.minutes + MINUTES_PER_DAY) % MINUTES_PER_DAY || MINUTES_PER_DAY;
  const amount = ((minutes - previous.minutes + MINUTES_PER_DAY) % MINUTES_PER_DAY) / span;
  blendSkyState(previous, next, amount, skyState);
  computeSunDirection(minutes, sunPath, skyState.sunDirection);
  skyState.moonDirection.copy(skyState.sunDirection).negate();
  const { lightDirection } = skyState;
  const isDay = minutes >= MINUTES_PER_DAY / 4 && minutes < (MINUTES_PER_DAY * 3) / 4;
  lightDirection.copy(isDay ? skyState.sunDirection : skyState.moonDirection);
  if (lightDirection.y < LEAST_LIGHT_HEIGHT) {
    const scale = LEAST_LIGHT_REACH / Math.hypot(lightDirection.x, lightDirection.z);
    lightDirection.set(lightDirection.x * scale, LEAST_LIGHT_HEIGHT, lightDirection.z * scale);
  }
  return skyState;
};
