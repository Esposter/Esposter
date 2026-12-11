import type { LaidGround } from "#src/models/world/LaidGround";
import type { RegionGround } from "#src/models/world/RegionGround";

import { HOME_REALM_GROUND_HEIGHT } from "#src/services/home/constants";
import { createWorldHeight } from "#src/services/world/createWorldHeight";
import { NotInitializedError } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

interface GroundSource {
  baseGrounds: readonly [RegionGround, ...RegionGround[]];
  getIsInHomeRealm: () => boolean;
  getLaidGrounds: () => readonly LaidGround[];
}
// The world's one ground, which everything in the world stands on: Windrise's with each region's laid over it from the
// Moment the region first comes within reach, and the realm's flat floor while the player is in the Serenitea
// Pot's realm. The session starts it with where the region grounds and the realm visit are read from, so the ground is
// Built again only as a region's ground arrives, and stops it as it unmounts
export const useWorldGroundStore = defineStore("world/ground", () => {
  const source = shallowRef<GroundSource>();
  const getSource = () => {
    if (!source.value) throw new NotInitializedError("WorldGroundStore");
    return source.value;
  };
  // The height function the ground stands on now, a new one each time a height it gives may have changed: a region's
  // Ground laid over the base arrives, or the realm's floor is taken up or left. What is drawn once and held reads it
  // By identity, one check a frame, and is written again only when it is a new one
  const groundHeight = computed<(x: number, z: number) => number>(() => {
    const { baseGrounds, getIsInHomeRealm, getLaidGrounds } = getSource();
    return getIsInHomeRealm() ? () => HOME_REALM_GROUND_HEIGHT : createWorldHeight(baseGrounds, getLaidGrounds());
  });
  const getGroundHeight = (x: number, z: number): number => groundHeight.value(x, z);
  const start = (nextSource: GroundSource) => {
    source.value = nextSource;
  };
  const stop = () => {
    source.value = undefined;
  };

  return { getGroundHeight, groundHeight, start, stop };
});
