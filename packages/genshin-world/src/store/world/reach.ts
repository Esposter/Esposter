import type { GroundPoint } from "genshin-engine";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { STANDING_REACH, STANDING_RECHECK_DISTANCE } from "#src/services/world/constants";
import { useWorldFrameStore } from "#src/store/session/frame";
import { computeGroundDistance } from "genshin-engine";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// What of the world is near enough the player to be stood in it. A region holds thousands of enemies, chests and
// Residents, and only those in reach are stepped, offered and drawn
export const useWorldReachStore = defineStore("world/reach", () => {
  // The ground point the reach is measured from, moved to the body only once it has gone a stretch from it, so what
  // Reads it is worked out again each stretch rather than each frame
  const reachCentre = shallowRef<GroundPoint>();
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const checkIsInReach = (point: GroundPoint, reach = STANDING_REACH): boolean =>
    Boolean(reachCentre.value && computeGroundDistance(reachCentre.value, point) <= reach);
  const start = (getBodyPosition: () => GroundPoint) => {
    const followBody = () => {
      const { x, z } = getBodyPosition();
      if (!checkIsInReach({ x, z }, STANDING_RECHECK_DISTANCE)) reachCentre.value = { x, z };
    };
    followBody();
    register(WorldFrameSlot.Reach, followBody);
  };
  const stop = () => {
    reachCentre.value = undefined;
  };
  return { checkIsInReach, start, stop };
});
