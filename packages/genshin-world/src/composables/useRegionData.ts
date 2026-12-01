import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { LaidGround } from "#src/models/world/LaidGround";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { Vector3 } from "three";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { regionGroundSchema } from "#src/models/world/RegionGround";
import { readRegionChestPlaces } from "#src/services/chest/readRegionChestPlaces";
import { gameDataLockKeys } from "#src/services/data/gameDataLockKeys";
import { readGameData } from "#src/services/data/readGameData";
import { measureLoadStep } from "#src/services/loading/measureLoadStep";
import { checkIsOutlineInReach } from "#src/services/world/checkIsOutlineInReach";
import { createRecheckDueCheck } from "#src/services/world/createRecheckDueCheck";
import { readLoadedRegion } from "#src/services/world/readLoadedRegion";
import { selectGroundKeysInReach } from "#src/services/world/selectGroundKeysInReach";
import { selectLaidGroundKeys } from "#src/services/world/selectLaidGroundKeys";
import { toLaidGround } from "#src/services/world/toLaidGround";
import { getResultAsync } from "@esposter/shared";
import { useLoop, useTres } from "@tresjs/core";

// Each region's data and the palettes its buildings are drawn in are fetched when the camera comes within reach of any
// Of its areas' outlines, and released when it leaves. Each region's ground, its own record or its areas' pieces, is
// Fetched as the region or that area comes within reach and kept once it arrives, since it is drawn past the reach a
// Region is released at. It is fetched rather than imported. Because the browser keeps an imported module for the life
// Of the page, so an imported region could never be released.
// Reach is rechecked only once the camera has moved a stretch, and a region whose data fails its schema or does not
// Arrive in time is logged and left undrawn while the rest of the world loads. The data is settled whenever every
// Region in reach has arrived or failed, which the first view's settling marks as the world ready to be shown
export const useRegionData = (
  origin: Vector3,
  regionDataBaseUrl: string,
  gameDataBaseUrl: string,
  catalogue: Catalogue,
) => {
  const { camera } = useTres();
  const { onBeforeRender } = useLoop();
  const regionDataMap = shallowReactive(new Map<string, LoadedRegion>());
  // Each ground laid over Windrise's, by its lock key, with the domain its key names, set once as it arrives and kept
  // After
  const regionGroundMap = shallowReactive(new Map<string, LaidGround>());
  // Each region's chest record by its id, set once as the region comes within reach and kept after, as its ground is
  const regionChestMap = shallowReactive(new Map<string, ChestPlace[]>());
  const groundKeys = selectLaidGroundKeys(gameDataLockKeys);
  const pendingGroundKeys = new Set<string>();
  const pendingChestRegionIds = new Set<string>();
  // The lock's chest key by region id, where a region the lock holds no chest record for has none
  const chestKeys: Partial<Record<string, GameDataKey>> = GameDataKeys.chests;
  const pendingRegionIds = new Set<string>();
  const wantedRegionIds = new Set<string>();
  const isRegionDataSettled = ref(false);
  const settle = () => {
    isRegionDataSettled.value = pendingRegionIds.size === 0 && pendingGroundKeys.size === 0;
  };
  // A load is requested once and held pending until it settles. One that fails leaves its id out of both, so the next
  // Check requests it again
  const requestLoad = <TLoaded>(
    pendingIds: Set<string>,
    id: string,
    load: () => Promise<TLoaded>,
    onLoaded: (loaded: TLoaded) => void,
  ) => {
    pendingIds.add(id);
    /* oxlint-disable-next-line typescript/no-floating-promises -- limit: match() handles both branches, so the promise
       it returns cannot reject and a frame has nothing to await it */
    getResultAsync(() => measureLoadStep("regions", load())).match(
      (loaded) => {
        pendingIds.delete(id);
        onLoaded(loaded);
        settle();
      },
      (error) => {
        pendingIds.delete(id);
        console.error(error);
        settle();
      },
    );
  };
  const checkIsRecheckDue = createRecheckDueCheck();

  onBeforeRender(() => {
    const activeCamera = camera.value;
    if (!activeCamera) return;
    const x = activeCamera.position.x + origin.x;
    const z = activeCamera.position.z + origin.z;
    if (!checkIsRecheckDue(x, z)) return;
    for (const key of selectGroundKeysInReach(catalogue.regions, groundKeys, x, z)) {
      if (regionGroundMap.has(key) || pendingGroundKeys.has(key)) continue;
      requestLoad(
        pendingGroundKeys,
        key,
        async () => toLaidGround(key, await readGameData(gameDataBaseUrl, key, regionGroundSchema), catalogue.regions),
        (laidGround) => {
          regionGroundMap.set(key, laidGround);
        },
      );
    }
    for (const { areas, id } of catalogue.regions) {
      const isInReach = areas.some(({ outline }) => checkIsOutlineInReach(outline, x, z));
      if (!isInReach) {
        wantedRegionIds.delete(id);
        regionDataMap.delete(id);
        continue;
      }

      wantedRegionIds.add(id);
      // A region the lock holds no chest record for has no chests to read
      const chestKey = chestKeys[id];
      if (chestKey !== undefined && !regionChestMap.has(id) && !pendingChestRegionIds.has(id))
        requestLoad(
          pendingChestRegionIds,
          id,
          () => readRegionChestPlaces(gameDataBaseUrl, chestKey),
          (places) => {
            regionChestMap.set(id, places);
          },
        );
      if (regionDataMap.has(id) || pendingRegionIds.has(id)) continue;
      requestLoad(
        pendingRegionIds,
        id,
        () => readLoadedRegion(regionDataBaseUrl, gameDataBaseUrl, id),
        (regionData) => {
          // A region that left reach while it was fetching is not kept
          if (wantedRegionIds.has(id)) regionDataMap.set(id, regionData);
        },
      );
    }
    // A check that has nothing to fetch settles at once
    settle();
  });

  return { isRegionDataSettled, regionChestMap, regionDataMap, regionGroundMap };
};
