import type { LaidGround } from "#src/models/world/LaidGround";
import type { WaterSurface } from "genshin-engine";

import { HOME_REALM_GROUND_HEIGHT } from "#src/services/home/constants";
import { createWorldHeight } from "#src/services/world/createWorldHeight";
import { useWorldTablesStore } from "#src/store/session/tables";
import { NotInitializedError } from "@esposter/shared";
import { createWaterLevelQuery } from "genshin-engine";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

interface GroundSource {
  getIsInHomeRealm: () => boolean;
  getLaidGrounds: () => readonly LaidGround[];
  // The waters of each region in reach that has its own
  getRegionWaters: () => readonly (readonly WaterSurface[])[];
}
// The world's one ground, which everything in the world stands on: Windrise's with each region's laid over it from the
// Moment the region first comes within reach, and the realm's flat floor while the player is in the Serenitea
// Pot's realm, with the water that lies over it. The session starts it with where the region grounds, their waters and
// The realm visit are read from, so the ground is built again only as a region's ground arrives, and stops it as it
// Unmounts
export const useWorldGroundStore = defineStore("world/ground", () => {
  const worldTablesStore = useWorldTablesStore();
  const source = shallowRef<GroundSource>();
  const getSource = () => {
    if (!source.value) throw new NotInitializedError("WorldGroundStore");
    return source.value;
  };
  // The height function the ground stands on now, a new one each time a height it gives may have changed: a region's
  // Ground laid over the base arrives, or the realm's floor is taken up or left. What is drawn once and held reads it
  // By identity, one check a frame, and is written again only when it is a new one
  const groundHeight = computed<(x: number, z: number) => number>(() => {
    const { getIsInHomeRealm, getLaidGrounds } = getSource();
    return getIsInHomeRealm()
      ? () => HOME_REALM_GROUND_HEIGHT
      : createWorldHeight(worldTablesStore.windriseData.baseGrounds, getLaidGrounds());
  });
  const getGroundHeight = (x: number, z: number): number => groundHeight.value(x, z);
  // The world's one sea with the waters of each region in reach laid in its place, and the sea alone in the realm
  const waterLevel = computed<(x: number, z: number) => number>(() => {
    const { getIsInHomeRealm, getRegionWaters } = getSource();
    return createWaterLevelQuery(
      worldTablesStore.windriseData.water.level,
      getIsInHomeRealm() ? [] : getRegionWaters(),
    );
  });
  const getWaterLevel = (x: number, z: number): number => waterLevel.value(x, z);
  const start = (nextSource: GroundSource) => {
    source.value = nextSource;
  };
  const stop = () => {
    source.value = undefined;
  };

  return { getGroundHeight, getWaterLevel, groundHeight, start, stop };
});
