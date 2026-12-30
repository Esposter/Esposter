import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { GameClock, Lamp, LampCells, LampTextures, LampUniforms } from "genshin-engine";

import { LAMP_REDRAW_DISTANCE } from "#src/services/constants";
import { watchImmediate } from "@vueuse/core";
import { computeLampCells, createLampTextures, listLampCells, syncLamps, writeLampLights } from "genshin-engine";
import { Vector3 } from "three";
import { onScopeDispose } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

interface LampsOptions {
  // The lamps are listed through it, so a region's hold no frame up as they arrive
  arrivalQueue: ArrivalQueue;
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
export const useLamps = ({ arrivalQueue, gameClock, getLamps, lampUniforms, origin }: LampsOptions): void => {
  const eye = new Vector3();
  const litEye = new Vector3();
  // The lamps every material is lit by, with the texture their light is written into
  let lit: { lamps: readonly Lamp[]; textures: LampTextures } | undefined;
  let litMinute = -1;
  watchImmediate(getLamps, (lamps) => {
    const listing = listLampCells(lamps);
    let lampCells: LampCells | undefined;
    let textures: LampTextures | undefined;
    // The lamps are listed by their cubes over as many frames as it takes, their textures made on the next, and every
    // Material handed them on the one after, whose draw binds each of the materials anew
    arrivalQueue.add((deadline) => {
      if (!lampCells) {
        let step = listing.next();
        while (!step.done && performance.now() < deadline) step = listing.next();
        if (step.done) lampCells = step.value;
        return true;
      }
      if (!textures) {
        textures = createLampTextures(lamps, lampCells);
        return true;
      }
      syncLamps(lampUniforms, textures);
      lit = { lamps, textures };
      litMinute = -1;
      return false;
    });
  });
  useSceneFrame(({ camera }) => {
    lampUniforms.origin.value.set(origin.x, 0, origin.z);
    if (!camera || !lit) return;
    const minute = Math.floor(gameClock.minutes);
    camera.getWorldPosition(eye).add(lampUniforms.origin.value);
    if (minute === litMinute && eye.distanceTo(litEye) < LAMP_REDRAW_DISTANCE) return;
    writeLampLights(lit.textures.lamps, lit.lamps, minute, eye);
    litEye.copy(eye);
    litMinute = minute;
  });
  onScopeDispose(() => {
    syncLamps(lampUniforms, createLampTextures([], computeLampCells([])));
  });
};
