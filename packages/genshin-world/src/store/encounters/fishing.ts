import type { Fish } from "#src/models/fishing/Fish";
import type { FishBait } from "#src/models/fishing/FishBait";
import type { FishingCast } from "#src/models/fishing/FishingCast";
import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";
import type { FishingPool } from "#src/models/fishing/FishingPool";
import type { FishingPropPlace } from "#src/models/fishing/FishingPropPlace";
import type { FishingUnlock } from "#src/models/fishing/FishingUnlock";
import type { FishProficient } from "#src/models/fishing/FishProficient";
import type { FishReward } from "#src/models/fishing/FishReward";
import type { FishRod } from "#src/models/fishing/FishRod";
import type { InputState } from "genshin-engine";

import { FishingPhase } from "#src/models/fishing/FishingPhase";
import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { addFishingCatch } from "#src/services/fishing/addFishingCatch";
import { checkIsFishingOpen } from "#src/services/fishing/checkIsFishingOpen";
import { computeFishingCatchAts } from "#src/services/fishing/computeFishingCatchAts";
import { computeFishingFish } from "#src/services/fishing/computeFishingFish";
import { computeFishingLure } from "#src/services/fishing/computeFishingLure";
import { computeFishingPointPlaces } from "#src/services/fishing/computeFishingPointPlaces";
import { computeFishingSplash } from "#src/services/fishing/computeFishingSplash";
import { computeFishingZone } from "#src/services/fishing/computeFishingZone";
import { computeStandingFishingStocks } from "#src/services/fishing/computeStandingFishingStocks";
import { drawFishingPointFish } from "#src/services/fishing/drawFishingPointFish";
import { drawFishingRange } from "#src/services/fishing/drawFishingRange";
import { drawFishingZoneTravel } from "#src/services/fishing/drawFishingZoneTravel";
import { pickFishingBait } from "#src/services/fishing/pickFishingBait";
import { readFish } from "#src/services/fishing/readFish";
import { readFishBaits } from "#src/services/fishing/readFishBaits";
import { readFishingPoints } from "#src/services/fishing/readFishingPoints";
import { readFishingPools } from "#src/services/fishing/readFishingPools";
import { readFishingProps } from "#src/services/fishing/readFishingProps";
import { readFishingUnlock } from "#src/services/fishing/readFishingUnlock";
import { readFishProficiencies } from "#src/services/fishing/readFishProficiencies";
import { readFishRewards } from "#src/services/fishing/readFishRewards";
import { readFishRods } from "#src/services/fishing/readFishRods";
import { startFishingCast } from "#src/services/fishing/startFishingCast";
import { stepFishingCast } from "#src/services/fishing/stepFishingCast";
import { checkIsQuestFinished } from "#src/services/quest/checkIsQuestFinished";
import { computeGameHour } from "#src/services/time/computeGameHour";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { InputAction } from "genshin-engine";
import { InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

const getNoRegionIds = (): string[] => [];
const getNoRandom = (): number => 0;
// The fishing of the world: the points in reach and whether fishing is open at them, the one cast held while a point is
// Fished, and the catch it puts in the bag. Each stock's catches are held until they return, so a stock refills fish by
// Fish. The game's tables are read once the world is ready. The session starts it with the pause, the regions in reach,
// The input and the random draw, and the catches the save holds, and stops it as it unmounts
export const useWorldFishingStore = defineStore("world/fishing", () => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldScreenStore = useWorldScreenStore();
  const worldQuestsStore = useWorldQuestsStore();
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { getWorldNow, onWorldReady, runInSession, setInventory } = worldSessionStore;
  // The regions in reach and the random draw, which the session sets as it starts
  let getRegionIds: () => string[] = getNoRegionIds;
  let random: () => number = getNoRandom;
  const fishingPoints = shallowRef<Readonly<Record<string, FishingPointPlace[]>>>({});
  const fishingProps = shallowRef<Readonly<Record<string, FishingPropPlace[]>>>({});
  const pools = shallowRef<Readonly<Record<string, FishingPool[]>>>({});
  const fishMap = shallowRef<ReadonlyMap<number, Fish>>(new Map());
  const baits = shallowRef<FishBait[]>([]);
  const rods = shallowRef<FishRod[]>([]);
  const proficiencyMap = shallowRef<ReadonlyMap<number, FishProficient>>(new Map());
  const rewardMap = shallowRef<ReadonlyMap<number, FishReward>>(new Map());
  const fishingUnlock = shallowRef<FishingUnlock | undefined>();
  // The catches each stock holds that are not yet back, by the stock's key
  const fishingCatchAts = shallowRef<ReadonlyMap<string, readonly Temporal.Instant[]>>(new Map());
  // The Serenitea Pot is held in the bag, and the quest that unlocks fishing is finished once it is carried. A quest
  // Not carried leaves the gate to the Pot alone
  const isFishingOpen = computed(() => {
    const unlock = fishingUnlock.value;
    const quest = unlock && worldQuestsStore.quests.find(({ id }) => id === String(unlock.questId));
    return checkIsFishingOpen({
      isSereniteaPotOwned: worldSessionStore.inventory.items.some(
        ({ definition }) => definition.id === unlock?.potItemId,
      ),
      isSereniteaPotQuestFinished:
        quest === undefined ? undefined : checkIsQuestFinished(quest, worldQuestsStore.questProgressMap.get(quest.id)),
    });
  });
  // The stocks of a region's pools standing at the moment, the game hour taken from the moment itself
  const getStandingStocks = (region: string, now: Temporal.Instant) =>
    computeStandingFishingStocks(pools.value, region, computeGameHour(now), fishingCatchAts.value, now);
  // A point draws from every pool of its region, so its points are in reach only while their region has a stock
  // Standing at the hour, the ripple the wiki's Fishing page puts on the spot as the fish are caught
  const fishingPointPlaces = computed(() => {
    const now = worldSessionStore.worldNow;
    return computeFishingPointPlaces(
      fishingPoints.value,
      getRegionIds(),
      (region) => getStandingStocks(region, now).length > 0,
    );
  });
  // The region each fishing point lies in, by the point's id, which its pools are drawn from
  const fishingPointRegionMap = computed(
    () =>
      new Map(
        getRegionIds().flatMap((region) => (fishingPoints.value[region] ?? []).map(({ id }) => [id, region] as const)),
      ),
  );
  // The bag's entries that are records of the table, in the bag's order
  const heldRecords = <T extends { id: number }>(records: readonly T[]): T[] =>
    worldSessionStore.inventory.items.flatMap(({ definition }) => records.filter(({ id }) => id === definition.id));
  const heldBaits = computed(() => heldRecords(baits.value));
  const heldRod = computed(() => heldRecords(rods.value)[0]);
  const pointId = shallowRef("");
  const cast = shallowRef<FishingCast>();
  const fishingRegion = computed(() => (pointId.value ? fishingPointRegionMap.value.get(pointId.value) : undefined));
  const startCast = (region: string): FishingCast | undefined => {
    const now = getWorldNow();
    const standingStocks = getStandingStocks(region, now);
    const bait = pickFishingBait(heldBaits.value, standingStocks);
    if (bait === undefined) return undefined;
    const draw = drawFishingPointFish(standingStocks, random(), new Set(bait.fishIds));
    const fish = draw === undefined ? undefined : fishMap.value.get(draw.fishId);
    const rod = heldRod.value;
    // The reel takes the proficiency's first gear, as no table says which gear a player holds
    const gear = fish === undefined ? undefined : proficiencyMap.value.get(fish.proficientId)?.gear[0];
    if (draw === undefined || fish === undefined || rod === undefined || gear === undefined) return undefined;
    return startFishingCast({
      fish,
      gear,
      nibbleSeconds: drawFishingRange(fish.feelerTimes, random),
      rod,
      stockKey: draw.stockKey,
      travel: drawFishingZoneTravel(fish, rod, random),
    });
  };
  // The cast steps while the fishing screen is open: a press at aim casts, and a press while the cast is out strikes it
  // And a hold reels it. A caught fish goes into the bag and is held against its stock, and a cast that is scared off,
  // Or lost, returns to aiming
  const stepFishing = ({
    isReeling,
    isStruck,
    seconds,
  }: {
    isReeling: boolean;
    isStruck: boolean;
    seconds: number;
  }) => {
    const region = fishingRegion.value;
    if (region === undefined || !isFishingOpen.value) return;
    if (cast.value === undefined) {
      if (isStruck) cast.value = startCast(region);
      return;
    }
    const next = stepFishingCast(cast.value, { isReeling, isStruck, seconds });
    if (next.phase === FishingPhase.Caught) {
      const caughtInventory = addFishingCatch(
        worldSessionStore.inventory,
        next.fish,
        rewardMap.value,
        worldTablesStore.nameText,
        worldTablesStore.materialDataMap,
        worldTablesStore.itemRooms,
      );
      // A catch the bag has no room for is refused, and the fish stays in its stock
      if (caughtInventory) {
        setInventory(caughtInventory);
        fishingCatchAts.value = computeFishingCatchAts(fishingCatchAts.value, next.stockKey, getWorldNow());
      }
      cast.value = undefined;
    } else cast.value = next.phase === FishingPhase.Aiming || next.phase === FishingPhase.Lost ? undefined : next;
  };
  // The cast as the fishing view shows it: its phase, the tension on the bar and the zone it is held in
  const castView = computed(() =>
    cast.value === undefined
      ? undefined
      : {
          phase: cast.value.phase,
          tension: cast.value.reel.tension,
          zone: computeFishingZone(cast.value.travel, cast.value.reelSeconds),
        },
  );
  // The point the line is out to, which holds the cast whatever the stock of its region is now
  const fishingPoint = computed(() =>
    fishingRegion.value === undefined
      ? undefined
      : fishingPoints.value[fishingRegion.value]?.find(({ id }) => id === pointId.value),
  );
  // The pieces the scene draws as the cast stands: the fish hooked at the lure, the lure the line is out to, and the
  // Splash of a strike that caught the bite
  const fishingScene = computed(() => ({
    fish: computeFishingFish({ cast: cast.value, point: fishingPoint.value }),
    lure: computeFishingLure({ isLineOut: cast.value !== undefined, point: fishingPoint.value }),
    splash: computeFishingSplash(cast.value),
  }));
  const checkIsFishingPoint = (id: string): boolean => fishingPointRegionMap.value.has(id);
  const openFishingPoint = (id: string) => {
    pointId.value = id;
  };
  const closeFishing = () => {
    pointId.value = "";
    cast.value = undefined;
  };
  // The fishing points' tables are read as the world starts, and the rest once the world is ready: a first frame draws
  // None of the points, pools or fish as objects
  const start = ({
    checkIsPaused,
    getRegionIds: nextGetRegionIds,
    inputState,
    random: nextRandom,
    savedFishingCatchAts,
  }: {
    checkIsPaused: () => boolean;
    getRegionIds: () => string[];
    inputState: InputState;
    random: () => number;
    savedFishingCatchAts: ReadonlyMap<string, readonly Temporal.Instant[]>;
  }) => {
    getRegionIds = nextGetRegionIds;
    random = nextRandom;
    fishingCatchAts.value = savedFishingCatchAts;
    // The fishing props are drawn as stand-ins in the regions the world loads, so the first frame reads them
    getSynchronizedFunction(() =>
      runInSession(
        () => readFishingProps(worldTablesStore.gameDataBaseUrl),
        (props) => {
          fishingProps.value = props;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
    onWorldReady(() => {
      getSynchronizedFunction(() =>
        runInSession(
          () =>
            Promise.all([
              readFishingPoints(worldTablesStore.gameDataBaseUrl),
              readFishingPools(worldTablesStore.gameDataBaseUrl),
              readFish(worldTablesStore.gameDataBaseUrl),
              readFishBaits(worldTablesStore.gameDataBaseUrl),
              readFishRods(worldTablesStore.gameDataBaseUrl),
              readFishProficiencies(worldTablesStore.gameDataBaseUrl),
              readFishRewards(worldTablesStore.gameDataBaseUrl),
              readFishingUnlock(worldTablesStore.gameDataBaseUrl),
            ]),
          ([points, regionPools, fishes, fishBaits, fishRods, proficiencies, rewards, unlock]) => {
            fishingPoints.value = points;
            fishingUnlock.value = unlock;
            pools.value = regionPools;
            fishMap.value = new Map(fishes.map((fish) => [fish.id, fish]));
            baits.value = fishBaits;
            rods.value = fishRods;
            proficiencyMap.value = new Map(proficiencies.map((proficiency) => [proficiency.id, proficiency]));
            rewardMap.value = new Map(rewards.map((reward) => [reward.rewardId, reward]));
          },
          (error) => {
            console.error(error);
          },
        ),
      )();
    });
    // The cast steps while the fishing screen is open and the world is not paused
    register(WorldFrameSlot.Fishing, ({ delta }) => {
      if (!checkIsPaused() && worldScreenStore.screenKind === ScreenKind.Fishing)
        stepFishing({
          isReeling: inputState.heldActions.has(InputAction.NormalAttack),
          isStruck: inputState.pressedActions.has(InputAction.NormalAttack),
          seconds: delta,
        });
    });
    // A fishing point's prompt, which is a use, opens the fishing screen at the point
    registerInteraction({
      kind: InteractionKind.Use,
      matches: ({ id }) => checkIsFishingPoint(id),
      order: InteractionDispatchOrder.UseFishingPoint,
      run: ({ id }) => {
        openFishingPoint(id);
        worldScreenStore.screenKind = ScreenKind.Fishing;
      },
    });
  };
  // The catches are left as they are, since the save reads them as the session stops, and the next start replaces them
  const stop = () => {
    getRegionIds = getNoRegionIds;
    pointId.value = "";
    cast.value = undefined;
  };

  return {
    castView,
    closeFishing,
    fishingCatchAts,
    fishingPointPlaces,
    fishingProps,
    fishingScene,
    isFishingOpen,
    start,
    stop,
  };
});
