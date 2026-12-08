import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";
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
import { readRegionPuzzlePlaces } from "#src/services/puzzle/readRegionPuzzlePlaces";
import { checkIsOutlineInReach } from "#src/services/world/checkIsOutlineInReach";
import { createRecheckDueCheck } from "#src/services/world/createRecheckDueCheck";
import { readLoadedRegion } from "#src/services/world/readLoadedRegion";
import { selectGroundKeysInReach } from "#src/services/world/selectGroundKeysInReach";
import { selectLaidGroundKeys } from "#src/services/world/selectLaidGroundKeys";
import { toLaidGround } from "#src/services/world/toLaidGround";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { useLoop, useTres } from "@tresjs/core";
import { ref, shallowReactive } from "vue";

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
  // Each region's puzzle places by its id, set and kept as its chests are
  const regionPuzzlePlaceMap = shallowReactive(new Map<string, PuzzlePlace[]>());
  const groundKeys = selectLaidGroundKeys(gameDataLockKeys);
  const pendingGroundKeys = new Set<string>();
  const pendingChestRegionIds = new Set<string>();
  const pendingPuzzleRegionIds = new Set<string>();
  // The lock's chest and puzzle keys by region id, where a region the lock holds no record for has none
  const chestKeys: Partial<Record<string, GameDataKey>> = GameDataKeys.chests;
  const puzzleKeys: Partial<Record<string, GameDataKey>> = GameDataKeys.puzzles;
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
    getSynchronizedFunction(() =>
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
      ),
    )();
  };
  // A region's record, by the lock's key for it, fetched once it comes within reach and kept after. A region the lock
  // Holds no key for has none
  const requestRegionRecord = <TRecord>(
    keys: Partial<Record<string, GameDataKey>>,
    pendingIds: Set<string>,
    recordMap: Map<string, TRecord>,
    id: string,
    read: (key: GameDataKey) => Promise<TRecord>,
  ) => {
    const key = keys[id];
    if (key === undefined || recordMap.has(id) || pendingIds.has(id)) return;
    requestLoad(
      pendingIds,
      id,
      () => read(key),
      (record) => {
        recordMap.set(id, record);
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
      requestRegionRecord(chestKeys, pendingChestRegionIds, regionChestMap, id, (key) =>
        readRegionChestPlaces(gameDataBaseUrl, key),
      );
      requestRegionRecord(puzzleKeys, pendingPuzzleRegionIds, regionPuzzlePlaceMap, id, (key) =>
        readRegionPuzzlePlaces(gameDataBaseUrl, key),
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

  return { isRegionDataSettled, regionChestMap, regionDataMap, regionGroundMap, regionPuzzlePlaceMap };
};
