import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { RegionId } from "#src/models/shared/RegionId";
import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { LaidRegion } from "#src/models/world/LaidRegion";
import type { Vector3 } from "three";
import type { Ref } from "vue";
import type { z } from "zod";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { chestPlaceSchema } from "#src/models/chest/ChestPlace";
import { oculusPlaceSchema } from "#src/models/oculus/OculusPlace";
import { puzzlePlaceSchema } from "#src/models/puzzle/PuzzlePlace";
import { materialSourcePlaceSchema } from "#src/models/wildlife/MaterialSourcePlace";
import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { halosRecordSchema } from "#src/models/world/HalosRecord";
import { regionGroundSchema } from "#src/models/world/RegionGround";
import { gameDataLockKeys } from "#src/services/data/gameDataLockKeys";
import { readGameData } from "#src/services/data/readGameData";
import { readGameDataOpener } from "#src/services/data/readGameDataOpener";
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
import { createUniqueArraySchema, getOrCreate, getResultAsync, getSynchronizedFunction } from "@esposter/shared";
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
  arrivalQueue: ArrivalQueue,
  createRegionRecordWorker: () => Worker,
) => {
  // What each region has laid over Windrise's ground, a new map each time grounds of it arrive, and the lock keys of
  // Every ground laid, each laid once and kept after
  const laidRegionMap = shallowRef<ReadonlyMap<string, LaidRegion>>(new Map());
  const laidGroundKeys = new Set<string>();
  // What every piece of each region's ground shares, read once for them all, and again where the read failed
  const regionSharedGroundMap = new Map<string, Promise<() => SharedGround>>();
  const readBuiltRecord = <TName extends BuiltRegionRecordName>(regionId: string, name: TName) =>
    readBuiltRegionRecord(createRegionRecordWorker, gameDataBaseUrl, regionId, name);
  const readSharedGround = async (regionId: string): Promise<() => SharedGround> => {
    const [cutsMessage, paintMessage] = await Promise.all([
      readBuiltRecord(regionId, BuiltRegionRecordName.GroundCuts),
      readBuiltRecord(regionId, BuiltRegionRecordName.GroundPaint),
    ]);
    return () => ({ cuts: cutsMessage?.data, paint: paintMessage?.data });
  };
  const requestSharedGround = (regionId: string): Promise<() => SharedGround> => {
    const sharedGround = regionSharedGroundMap.get(regionId) ?? readSharedGround(regionId);
    regionSharedGroundMap.set(regionId, sharedGround);
    return getResultAsync(() => sharedGround).match(
      (openSharedGround) => openSharedGround,
      (error) => {
        regionSharedGroundMap.delete(regionId);
        throw error;
      },
    );
  };
  const groundKeys = selectLaidGroundKeys(gameDataLockKeys);
  const pendingGroundKeys = new Set<string>();
  // The regions in reach as of the last check
  const reachedRegionIds = new Set<string>();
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
    for (const { pendingIds } of drawnReads) pendingCount += pendingIds.intersection(ownRegionIds).size;
    for (const key of pendingGroundKeys) if (ownGroundKeys.has(key)) pendingCount++;
    ownReadCount = pendingCount === 0 ? 0 : Math.max(ownReadCount, pendingCount);
    regionDataProgress.value = pendingCount === 0 ? 1 : 1 - pendingCount / ownReadCount;
  };
  // Whether a region's reads are made now: the region the camera stands in at once, and a neighbour once the world is
  // Ready
  const checkIsReadNow = (regionId: string): boolean => isWorldReady.value || ownRegionIds.has(regionId);
  // A load is requested once and held pending until what it read is taken in, in its turn among what else arrives. One
  // That fails leaves its id out of both, so the next check requests it again. One load may hold several ids pending,
  // Which settle together
  const requestLoad = <TId extends string, TLoaded>(
    pendingIds: Set<TId>,
    ids: readonly TId[],
    load: () => Promise<TLoaded>,
    onLoaded: (loaded: TLoaded) => void,
  ) => {
    for (const id of ids) pendingIds.add(id);
    getSynchronizedFunction(() =>
      getResultAsync(() => measureLoadStep("regions", load())).match(
        (loaded) => {
          arrivalQueue.add(() => {
            for (const id of ids) pendingIds.delete(id);
            onLoaded(loaded);
            settle();
            return false;
          });
        },
        (error) => {
          for (const id of ids) pendingIds.delete(id);
          console.error(error);
          settle();
        },
      ),
    )();
  };
  // One kind of record every region has, read by the region's id once it comes within reach, and opened as it is taken
  // In, while it is still wanted
  const createRegionRead = <TRecord>(
    read: (id: RegionId) => Promise<() => TRecord>,
    checkIsWanted: (id: RegionId) => boolean = () => true,
  ) => {
    const pendingIds = new Set<RegionId>();
    const recordMap = shallowReactive(new Map<RegionId, TRecord>());
    return {
      pendingIds,
      recordMap,
      request: (id: RegionId) => {
        if (recordMap.has(id) || pendingIds.has(id)) return;
        requestLoad(
          pendingIds,
          [id],
          () => read(id),
          (openRecord) => {
            if (checkIsWanted(id)) recordMap.set(id, openRecord());
          },
        );
      },
    };
  };
  // What the game places in a region for the player to find, each kept once it arrives, as the region's ground is
  const createPlacedRead = <TPlace extends { id: string }>(
    keys: Readonly<Record<RegionId, GameDataKey>>,
    placeSchema: z.ZodType<TPlace>,
  ) =>
    createRegionRead((id) => readGameDataOpener(gameDataBaseUrl, keys[id], createUniqueArraySchema(placeSchema, "id")));
  const chestRead = createPlacedRead(GameDataKeys.chests, chestPlaceSchema);
  const puzzleRead = createPlacedRead(GameDataKeys.puzzles, puzzlePlaceSchema);
  const materialSourceRead = createPlacedRead(GameDataKeys.materialSources, materialSourcePlaceSchema);
  const oculusRead = createPlacedRead(GameDataKeys.oculi, oculusPlaceSchema);
  const placedReads = [chestRead, puzzleRead, materialSourceRead, oculusRead];
  // What a region is drawn from, which the world waits on where the camera stands, each let go as its region leaves
  // Reach, and not taken in where it left while it was being read
  const createDrawnRead = <TRecord>(read: (id: RegionId) => Promise<() => TRecord>) =>
    createRegionRead(read, (id) => reachedRegionIds.has(id));
  const regionRead = createDrawnRead(async (id) => {
    const loadedRegion = await readLoadedRegion(regionDataBaseUrl, gameDataBaseUrl, id);
    return () => loadedRegion;
  });
  const haloRead = createDrawnRead(async (id) => {
    const record = await readRegionRecord(gameDataBaseUrl, id, "halos", halosRecordSchema);
    return () => record?.haloGroups ?? [];
  });
  const lampRead = createDrawnRead(async (id) => {
    const message = await readBuiltRecord(id, BuiltRegionRecordName.Lamps);
    return () => message?.data ?? [];
  });
  const loftRead = createDrawnRead(async (id) => {
    const message = await readBuiltRecord(id, BuiltRegionRecordName.Lofts);
    return () => message?.data ?? [];
  });
  const drawnReads = [regionRead, haloRead, lampRead, loftRead];
  // A region's grounds by their lock keys, with what they share. A ground that fails is logged and left out, and
  // Requested again by the next check, so it holds back none of the others
  const readRegionGrounds = async (regionId: string, keys: readonly GameDataKey[]) => {
    const [openSharedGround, ...pieces] = await Promise.all([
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
    return { openSharedGround, pieces: pieces.flat() };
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
        ({ openSharedGround, pieces }) => {
          if (pieces.length === 0) return;
          for (const { key } of pieces) laidGroundKeys.add(key);
          laidRegionMap.value = layRegionGrounds(laidRegionMap.value, region, {
            ...openSharedGround(),
            grounds: pieces.map(({ laidGround }) => laidGround),
          });
        },
      );
    for (const { areas, id } of catalogue.regions) {
      if (!areas.some(({ outline }) => checkIsOutlineInReach(outline, x, z))) {
        reachedRegionIds.delete(id);
        for (const { recordMap } of drawnReads) recordMap.delete(id);
        continue;
      }

      reachedRegionIds.add(id);
      if (checkIsReadNow(id)) for (const { request } of [...placedReads, ...drawnReads]) request(id);
    }
    // A check that has nothing to fetch settles at once
    settle();
  });

  return {
    isRegionDataSettled,
    laidRegionMap,
    regionChestMap: chestRead.recordMap,
    regionDataMap: regionRead.recordMap,
    regionDataProgress,
    regionHaloGroupsMap: haloRead.recordMap,
    regionLampsMap: lampRead.recordMap,
    regionLoftsMap: loftRead.recordMap,
    regionMaterialSourceMap: materialSourceRead.recordMap,
    regionOculusMap: oculusRead.recordMap,
    regionPuzzlePlaceMap: puzzleRead.recordMap,
  };
};
