import type { GameClock, Lamp, LampUniforms } from "genshin-engine";
import type { DataTexture } from "three";

import { LAMP_REDRAW_DISTANCE } from "#src/services/constants";
import { watchImmediate } from "@vueuse/core";
import { syncLamps, writeLampLights } from "genshin-engine";
import { Vector3 } from "three";
import { onScopeDispose } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

interface LampsOptions {
  gameClock: GameClock;
  // The lamps of the regions in reach
  getLamps: () => readonly Lamp[];
  lampUniforms: LampUniforms;
  // The world's place the scene's origin stands on
  origin: Vector3;
}
// The lamps of the regions in reach, which every material is lit by. They are listed by cube anew only as a region
// Comes in reach or leaves it. Some shine by the hour and some by how far the eye stands from them, so their light is
// Written again once a minute of the game's day, and once the eye has moved `LAMP_REDRAW_DISTANCE`
export const useLamps = ({ gameClock, getLamps, lampUniforms, origin }: LampsOptions): void => {
  const eye = new Vector3();
  const litEye = new Vector3();
  let lampTexture: DataTexture | undefined;
  let litMinute = -1;
  watchImmediate(getLamps, (lamps) => {
    lampTexture = syncLamps(lampUniforms, lamps);
    litMinute = -1;
  });
  useSceneFrame(({ camera }) => {
    lampUniforms.origin.value.set(origin.x, 0, origin.z);
    if (!camera || !lampTexture) return;
    const minute = Math.floor(gameClock.minutes);
    camera.getWorldPosition(eye).add(lampUniforms.origin.value);
    if (minute === litMinute && eye.distanceTo(litEye) < LAMP_REDRAW_DISTANCE) return;
    writeLampLights(lampTexture, getLamps(), minute, eye);
    litEye.copy(eye);
    litMinute = minute;
  });
  onScopeDispose(() => {
    syncLamps(lampUniforms, []);
  });
};
