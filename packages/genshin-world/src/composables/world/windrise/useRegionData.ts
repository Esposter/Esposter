import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { OculusPlace } from "#src/models/oculus/OculusPlace";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";
import type { RegionId } from "#src/models/shared/RegionId";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { LaidRegion } from "#src/models/world/LaidRegion";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { Vector3 } from "three";
import type { Ref } from "vue";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { oculusPlaceSchema } from "#src/models/oculus/OculusPlace";
import { puzzlePlaceSchema } from "#src/models/puzzle/PuzzlePlace";
import { materialSourcePlaceSchema } from "#src/models/wildlife/MaterialSourcePlace";
import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { regionGroundSchema } from "#src/models/world/RegionGround";
import { regionGroundPaintSchema } from "#src/models/world/RegionGroundPaint";
import { readRegionChestPlaces } from "#src/services/chest/readRegionChestPlaces";
import { gameDataLockKeys } from "#src/services/data/gameDataLockKeys";
import { readGameData } from "#src/services/data/readGameData";
import { readRegionPlaces } from "#src/services/data/readRegionPlaces";
import { measureLoadStep } from "#src/services/loading/measureLoadStep";
import { checkIsOutlineInReach } from "#src/services/world/checkIsOutlineInReach";
import { createRecheckDueCheck } from "#src/services/world/createRecheckDueCheck";
import { layRegionGrounds } from "#src/services/world/layRegionGrounds";
import { parseGroundPieceKey } from "#src/services/world/parseGroundPieceKey";
import { readBuiltRegionRecord } from "#src/services/world/readBuiltRegionRecord";
import { readLoadedRegion } from "#src/services/world/readLoadedRegion";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { selectGroundKeysInReach } from "#src/services/world/selectGroundKeysInReach";
import { selectLaidGroundKeys } from "#src/services/world/selectLaidGroundKeys";
import { toLaidGround } from "#src/services/world/toLaidGround";
import { getOrCreate, getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { computeOutlineDistance } from "genshin-engine/pure";
import { computed, ref, shallowReactive, shallowRef } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

// What every piece of a region's ground shares: its paint and its cuts
type SharedGround = Pick<LaidRegion, "cuts" | "paint">;
// Each region's data and the palettes its buildings are drawn in are fetched when the camera comes within reach of any
// Of its areas' outlines, and released when it leaves. Each region's ground, its own record or its areas' pieces, is
// Fetched as the region or that area comes within reach and kept once it arrives, since it is drawn past the reach a
// Region is released at. The pieces a check asks for of one region are laid together once all of them have arrived or
// Failed, since each laying builds the world's ground again. It is fetched rather than imported. Because the browser
// Keeps an imported module for the life of the page, so an imported region could never be released. Reach is rechecked
// Only once the camera has moved a stretch, and a region whose data fails its schema or does not arrive in time is
// Logged and left undrawn while the rest of the world loads. The data is settled whenever every region the camera
// Stands in has arrived or failed, which the first view's settling marks as the world ready to be shown. A region in
// Reach that the camera does not stand in is fetched only once the world is ready, so a neighbour's data never holds
// The world back, and the reach loads it as the camera comes near it from then on
export const useRegionData = (
  origin: Vector3,
  regionDataBaseUrl: string,
  gameDataBaseUrl: string,
  catalogue: Catalogue,
  isWorldReady: Ref<boolean>,
  createRegionRecordWorker: () => Worker,
) => {
  const regionDataMap = shallowReactive(new Map<RegionId, LoadedRegion>());
  // What each region has laid over Windrise's ground, a new map each time grounds of it arrive, and the lock keys of
  // Every ground laid, each laid once and kept after
  const laidRegionMap = shallowRef<ReadonlyMap<string, LaidRegion>>(new Map());
  const laidGroundKeys = new Set<string>();
  // What every piece of each region's ground shares, read once for them all, and again where the read failed
  const regionSharedGroundMap = new Map<string, Promise<SharedGround>>();
  const readSharedGround = async (regionId: string): Promise<SharedGround> => {
    const [cuts, paint] = await Promise.all([
      readBuiltRegionRecord(createRegionRecordWorker, gameDataBaseUrl, regionId, BuiltRegionRecordName.GroundCuts),
      readRegionRecord(gameDataBaseUrl, regionId, "ground-paint", regionGroundPaintSchema),
    ]);
    return { cuts, paint };
  };
  const requestSharedGround = (regionId: string): Promise<SharedGround> => {
    const sharedGround = regionSharedGroundMap.get(regionId) ?? readSharedGround(regionId);
    regionSharedGroundMap.set(regionId, sharedGround);
    return getResultAsync(() => sharedGround).match(
      (shared) => shared,
      (error) => {
        regionSharedGroundMap.delete(regionId);
        throw error;
      },
    );
  };
  // Each region's chest record by its id, set once as the region comes within reach and kept after, as its ground is
  const regionChestMap = shallowReactive(new Map<RegionId, ChestPlace[]>());
  // Each region's puzzle places by its id, set and kept as its chests are
  const regionPuzzlePlaceMap = shallowReactive(new Map<RegionId, PuzzlePlace[]>());
  // Each region's material sources by its id, set and kept as its chests are
  const regionMaterialSourceMap = shallowReactive(new Map<RegionId, MaterialSourcePlace[]>());
  // Each region's Oculi by its id, set and kept as its chests are
  const regionOculusMap = shallowReactive(new Map<RegionId, OculusPlace[]>());
  const groundKeys = selectLaidGroundKeys(gameDataLockKeys);
  const pendingGroundKeys = new Set<string>();
  const pendingChestRegionIds = new Set<string>();
  const pendingPuzzleRegionIds = new Set<string>();
  const pendingMaterialSourceRegionIds = new Set<string>();
  const pendingOculusRegionIds = new Set<string>();
  // The lock's chest, puzzle, material source and Oculus keys by region id. A region without its record fails the
  // Typecheck
  const chestKeys: Record<RegionId, GameDataKey> = GameDataKeys.chests;
  const puzzleKeys: Record<RegionId, GameDataKey> = GameDataKeys.puzzles;
  const materialSourceKeys: Record<RegionId, GameDataKey> = GameDataKeys.materialSources;
  const oculusKeys: Record<RegionId, GameDataKey> = GameDataKeys.oculi;
  const pendingRegionIds = new Set<string>();
  const wantedRegionIds = new Set<string>();
  // The regions the camera stands in as of the last check, the only ones the world waits on
  const ownRegionIds = new Set<string>();
  // A trip can leave a ground piece behind without leaving its region. Only pieces still in reach hold the view.
  const ownGroundKeys = new Set<string>();
  // Whether the last check ran before the world was ready, so the first check once it is ready makes the held reads
  let isCheckedBeforeReady = false;
  // How much of the regions the camera stands in has arrived, from 0 to 1, by the most of their reads that were ever
  // Under way at once since they last all had
  const regionDataProgress = ref(0);
  const isRegionDataSettled = computed(() => regionDataProgress.value === 1);
  let ownReadCount = 0;
  const settle = () => {
    let pendingCount = 0;
    for (const id of pendingRegionIds) if (ownRegionIds.has(id)) pendingCount++;
    for (const key of pendingGroundKeys) if (ownGroundKeys.has(key)) pendingCount++;
    ownReadCount = pendingCount === 0 ? 0 : Math.max(ownReadCount, pendingCount);
    regionDataProgress.value = pendingCount === 0 ? 1 : 1 - pendingCount / ownReadCount;
  };
  // Whether a region's reads are made now: the region the camera stands in at once, and a neighbour once the world is
  // Ready
  const checkIsReadNow = (regionId: string): boolean => isWorldReady.value || ownRegionIds.has(regionId);
  // A load is requested once and held pending until it settles. One that fails leaves its id out of both, so the next
  // Check requests it again. One load may hold several ids pending, which settle together
  const requestLoad = <TLoaded>(
    pendingIds: Set<string>,
    ids: readonly string[],
    load: () => Promise<TLoaded>,
    onLoaded: (loaded: TLoaded) => void,
  ) => {
    for (const id of ids) pendingIds.add(id);
    getSynchronizedFunction(() =>
      getResultAsync(() => measureLoadStep("regions", load())).match(
        (loaded) => {
          for (const id of ids) pendingIds.delete(id);
          onLoaded(loaded);
          settle();
        },
        (error) => {
          for (const id of ids) pendingIds.delete(id);
          console.error(error);
          settle();
        },
      ),
    )();
  };
  // A region's record, by the lock's key for it, fetched once it comes within reach and kept after
  const requestRegionRecord = <TRecord>(
    keys: Record<RegionId, GameDataKey>,
    pendingIds: Set<string>,
    recordMap: Map<RegionId, TRecord>,
    id: RegionId,
    read: (key: GameDataKey) => Promise<TRecord>,
  ) => {
    if (recordMap.has(id) || pendingIds.has(id)) return;
    requestLoad(
      pendingIds,
      [id],
      () => read(keys[id]),
      (record) => {
        recordMap.set(id, record);
      },
    );
  };
  // A region's grounds by their lock keys, with what they share. A ground that fails is logged and left out, and
  // Requested again by the next check, so it holds back none of the others
  const readRegionGrounds = async (regionId: string, keys: readonly GameDataKey[]) => {
    const [sharedGround, ...pieces] = await Promise.all([
      requestSharedGround(regionId),
      ...keys.map((key) =>
        getResultAsync(() => readGameData(gameDataBaseUrl, key, regionGroundSchema)).match(
          (ground) => [{ key, laidGround: toLaidGround(key, ground, catalogue.regions) }],
          (error) => {
            console.error(error);
            return [];
          },
        ),
      ),
    ]);
    return { pieces: pieces.flat(), sharedGround };
  };
  const checkIsRecheckDue = createRecheckDueCheck();

  useSceneFrame(({ camera: activeCamera }) => {
    if (!activeCamera) return;
    const x = activeCamera.position.x + origin.x;
    const z = activeCamera.position.z + origin.z;
    // A check made before the world is ready is made again once it is, so the neighbours it held are read then
    if (!checkIsRecheckDue(x, z) && !(isCheckedBeforeReady && isWorldReady.value)) return;
    isCheckedBeforeReady = !isWorldReady.value;
    ownRegionIds.clear();
    for (const { areas, id } of catalogue.regions)
      if (areas.some(({ outline }) => computeOutlineDistance(outline, x, z) === 0)) ownRegionIds.add(id);
    ownGroundKeys.clear();
    const regionGroundKeysMap = new Map<string, GameDataKey[]>();
    for (const key of selectGroundKeysInReach(catalogue.regions, groundKeys, x, z)) {
      if (laidGroundKeys.has(key)) continue;
      const { region } = parseGroundPieceKey(key);
      if (ownRegionIds.has(region)) ownGroundKeys.add(key);
      if (pendingGroundKeys.has(key) || !checkIsReadNow(region)) continue;
      getOrCreate(regionGroundKeysMap, region, () => []).push(key);
    }
    for (const [region, keys] of regionGroundKeysMap)
      requestLoad(
        pendingGroundKeys,
        keys,
        () => readRegionGrounds(region, keys),
        ({ pieces, sharedGround }) => {
          if (pieces.length === 0) return;
          for (const { key } of pieces) laidGroundKeys.add(key);
          laidRegionMap.value = layRegionGrounds(laidRegionMap.value, region, {
            ...sharedGround,
            grounds: pieces.map(({ laidGround }) => laidGround),
          });
        },
      );
    for (const { areas, id } of catalogue.regions) {
      const isInReach = areas.some(({ outline }) => checkIsOutlineInReach(outline, x, z));
      if (!isInReach) {
        wantedRegionIds.delete(id);
        regionDataMap.delete(id);
        continue;
      }

      wantedRegionIds.add(id);
      if (!checkIsReadNow(id)) continue;
      requestRegionRecord(chestKeys, pendingChestRegionIds, regionChestMap, id, (key) =>
        readRegionChestPlaces(gameDataBaseUrl, key),
      );
      requestRegionRecord(puzzleKeys, pendingPuzzleRegionIds, regionPuzzlePlaceMap, id, (key) =>
        readRegionPlaces(gameDataBaseUrl, key, puzzlePlaceSchema),
      );
      requestRegionRecord(materialSourceKeys, pendingMaterialSourceRegionIds, regionMaterialSourceMap, id, (key) =>
        readRegionPlaces(gameDataBaseUrl, key, materialSourcePlaceSchema),
      );
      requestRegionRecord(oculusKeys, pendingOculusRegionIds, regionOculusMap, id, (key) =>
        readRegionPlaces(gameDataBaseUrl, key, oculusPlaceSchema),
      );
      if (regionDataMap.has(id) || pendingRegionIds.has(id)) continue;
      requestLoad(
        pendingRegionIds,
        [id],
        () => readLoadedRegion(regionDataBaseUrl, gameDataBaseUrl, id, createRegionRecordWorker),
        (regionData) => {
          // A region that left reach while it was fetching is not kept
          if (wantedRegionIds.has(id)) regionDataMap.set(id, regionData);
        },
      );
    }
    // A check that has nothing to fetch settles at once
    settle();
  });

  return {
    isRegionDataSettled,
    laidRegionMap,
    regionChestMap,
    regionDataMap,
    regionDataProgress,
    regionMaterialSourceMap,
    regionOculusMap,
    regionPuzzlePlaceMap,
  };
};
