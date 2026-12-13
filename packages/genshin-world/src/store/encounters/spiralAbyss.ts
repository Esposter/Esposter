import type { AttributeLine } from "#src/models/character/AttributeLine";
import type { AbyssArena } from "#src/models/spiralAbyss/AbyssArena";
import type { AbyssBenedictionChoice } from "#src/models/spiralAbyss/AbyssBenedictionChoice";
import type { AbyssBlessingState } from "#src/models/spiralAbyss/AbyssBlessingState";
import type { AbyssCarryMember } from "#src/models/spiralAbyss/AbyssCarryMember";
import type { AbyssChamber } from "#src/models/spiralAbyss/AbyssChamber";
import type { AbyssFloor } from "#src/models/spiralAbyss/AbyssFloor";
import type { AbyssPeriod } from "#src/models/spiralAbyss/AbyssPeriod";
import type { AbyssProgress } from "#src/models/spiralAbyss/AbyssProgress";
import type { AbyssTables } from "#src/models/spiralAbyss/AbyssTables";
import type { WorldChallengeStep } from "#src/models/world/WorldChallengeStep";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { applyAbyssBlessingReaction } from "#src/services/spiralAbyss/applyAbyssBlessingReaction";
import { applyAbyssCarry } from "#src/services/spiralAbyss/applyAbyssCarry";
import { checkIsAbyssChallengeCleared } from "#src/services/spiralAbyss/checkIsAbyssChallengeCleared";
import { checkIsAbyssChallengeFailed } from "#src/services/spiralAbyss/checkIsAbyssChallengeFailed";
import { checkIsAbyssCorridorFloor } from "#src/services/spiralAbyss/checkIsAbyssCorridorFloor";
import {
  ABYSS_CORRIDOR_REWARD_GROUP,
  ABYSS_ENTRANCE_INTERACTABLE_ID,
  ABYSS_ENTRANCE_POSITION,
} from "#src/services/spiralAbyss/constants";
import { createAbyssArena } from "#src/services/spiralAbyss/createAbyssArena";
import { createInitialAbyssBlessingState } from "#src/services/spiralAbyss/createInitialAbyssBlessingState";
import { defeatAbyssArenaEnemy } from "#src/services/spiralAbyss/defeatAbyssArenaEnemy";
import { findAbyssPeriodAt } from "#src/services/spiralAbyss/findAbyssPeriodAt";
import { getAbyssBenedictionAttributeLines } from "#src/services/spiralAbyss/getAbyssBenedictionAttributeLines";
import { getAbyssChamberBlessing } from "#src/services/spiralAbyss/getAbyssChamberBlessing";
import { getAbyssChamberSeconds } from "#src/services/spiralAbyss/getAbyssChamberSeconds";
import { getAbyssCycleKey } from "#src/services/spiralAbyss/getAbyssCycleKey";
import { getAbyssFloorsOffered } from "#src/services/spiralAbyss/getAbyssFloorsOffered";
import { readAbyssTables } from "#src/services/spiralAbyss/readAbyssTables";
import { settleAbyssClear } from "#src/services/spiralAbyss/settleAbyssClear";
import { stepAbyssArena } from "#src/services/spiralAbyss/stepAbyssArena";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction, MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// A Benediction a Corridor chamber offers before it starts, with the chamber and floor it starts
interface AbyssPendingChoice {
  chamber: AbyssChamber;
  choices: AbyssBenedictionChoice[];
  floor: AbyssFloor;
}
// The Spiral Abyss on the world: its periods, floors, enemy kinds, Benedictions and rewards read once, a chamber
// Entered in the arena beside the entrance, and the bonus lines the chamber's Benediction gives the party. The arena's
// Camp is fought on the domain's mechanism. A clear is settled into the progress of its cycle, its rewards paid and its
// Health and energy carried into the next chamber, and a reaction in a Moon Spire chamber is answered by the period's
// Blessing. The session starts it over the progress the save holds, and it enters its arena in the area the entrance
// Stands in. The session stops it as it unmounts
export const useWorldSpiralAbyssStore = defineStore("world/spiralAbyss", () => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, getWorldNow, runInSession, setInventory, setWallet } = worldSessionStore;
  // The tables the entrance reads as it first opens, and holds after
  const abyssTables = shallowRef<AbyssTables>();
  const abyssPeriods = computed(() => abyssTables.value?.periods ?? []);
  const abyssFloors = computed(() => abyssTables.value?.floors ?? []);
  const abyssEnemyKinds = computed(() => abyssTables.value?.enemyKinds ?? {});
  const abyssBenedictionChoices = computed(() => abyssTables.value?.benedictionChoices ?? {});
  const abyssRewards = computed(() => abyssTables.value?.rewards);
  // The period covering the instant the entrance was opened, which the entry's blessing and floors come from
  const abyssEntrancePeriod = shallowRef<AbyssPeriod>();
  const abyssPendingChoice = shallowRef<AbyssPendingChoice>();
  const abyssArena = shallowRef<AbyssArena>();
  // The progress of each cycle, keyed as the save keys it, replaced whole on each clear so the save sync sees the
  // Change
  const abyssProgressMap = shallowRef<ReadonlyMap<string, AbyssProgress>>(new Map());
  // The Moon Spire period the running chamber is fought in, none for a Corridor chamber, and what the blessing has done
  // In its arena
  const abyssChamberPeriod = shallowRef<AbyssPeriod>();
  const abyssBlessingState = shallowRef<AbyssBlessingState>(createInitialAbyssBlessingState());
  // The health and energy the last clear leaves the party with, which the next chamber starts from
  const abyssCarry = shallowRef<AbyssCarryMember[]>([]);
  // The area the entrance stands in, which the arena is entered in, and the bonus lines a chamber's Benediction gives
  // The whole party, which the combat reads
  let areaId = "";
  const bonusLines = shallowRef<AttributeLine[]>([]);

  const abyssBlessing = computed(() => abyssEntrancePeriod.value?.blessing);
  const abyssArenaBlessing = computed(() => abyssChamberPeriod.value?.blessing);
  const abyssFloorsOffered = computed(() => getAbyssFloorsOffered(abyssFloors.value, abyssEntrancePeriod.value));
  const abyssChoices = computed(() => abyssPendingChoice.value?.choices);
  const abyssChoiceChamberIndex = computed(() => abyssPendingChoice.value?.chamber.index);
  const abyssChoiceFloorIndex = computed(() => abyssPendingChoice.value?.floor.index);
  // The camp of the half in play, which the enemies spawn while the chamber runs
  const abyssCamps = computed(() => {
    const camp = abyssArena.value?.camp;
    return camp ? [camp] : [];
  });
  // The entrance opened: its tables are read the first time it opens and held after, and the period covering the
  // Instant it opened gives the entry its blessing and the floors it offers. A read that fails is logged, and the next
  // Open reads again. An open while the read is on its way starts no second read, and the read's period is the one its
  // First open gave
  let isReadingAbyssTables = false;
  const openAbyssEntrance = () => {
    const openedAt = getWorldNow();
    if (abyssTables.value) {
      abyssEntrancePeriod.value = findAbyssPeriodAt(abyssTables.value.periods, openedAt);
      return;
    }
    if (isReadingAbyssTables) return;
    isReadingAbyssTables = true;
    getSynchronizedFunction(() =>
      runInSession(
        () => readAbyssTables(worldTablesStore.gameDataBaseUrl),
        (tables) => {
          abyssTables.value = tables;
          abyssEntrancePeriod.value = findAbyssPeriodAt(tables.periods, openedAt);
        },
        (error) => {
          isReadingAbyssTables = false;
          console.error(error);
        },
      ),
    )();
  };
  // A chamber's arena starts on the party set, and a Benediction's lines hold for the chamber alone, so a refused arena
  // Keeps none. The carry of the last clear lands on the members still in the party as the chamber starts, and is spent
  // With it
  const startAbyssChamber = (floor: AbyssFloor, chamber: AbyssChamber, towerBuffId?: number) => {
    const teams = party.teams.filter(({ characterIds }) => characterIds.length > 0).slice(0, floor.teamCount);
    const arena = createAbyssArena(
      floor,
      chamber,
      teams,
      abyssEnemyKinds.value,
      areaId,
      ABYSS_ENTRANCE_POSITION,
      getWorldNow().epochMilliseconds,
    );
    if (arena === undefined) return;
    abyssArena.value = arena;
    abyssChamberPeriod.value = checkIsAbyssCorridorFloor(floor) ? undefined : abyssEntrancePeriod.value;
    abyssBlessingState.value = createInitialAbyssBlessingState();
    const carried = abyssCarry.value.filter(({ characterId }) => party.characterIdMemberMap.has(characterId));
    if (carried.length > 0) party.characterIdMemberMap = applyAbyssCarry(party.characterIdMemberMap, carried);
    abyssCarry.value = [];
    bonusLines.value = towerBuffId === undefined ? [] : getAbyssBenedictionAttributeLines(towerBuffId);
  };
  // A chamber picked at the entry: a Corridor chamber offers its Benedictions first, a Moon Spire chamber starts at
  // Once, and a Chamber nothing offers is not entered
  const enterAbyssChamber = (floorId: number, chamberId: number) => {
    const floor = abyssFloors.value.find(({ id }) => id === floorId);
    const chamber = floor?.chambers.find(({ id }) => id === chamberId);
    if (!floor || !chamber || abyssArena.value || abyssPendingChoice.value) return;
    const blessing = getAbyssChamberBlessing(
      floor,
      abyssPeriods.value,
      abyssBenedictionChoices.value[String(chamber.id)] ?? [],
      getWorldNow(),
    );
    if (blessing === undefined) return;
    if (blessing.kind === "choices") {
      abyssPendingChoice.value = { chamber, choices: blessing.choices, floor };
      return;
    }
    startAbyssChamber(floor, chamber);
  };
  // The Benediction the party takes starts the chamber it was offered for, with its lines on the party
  const chooseAbyssBenediction = (towerBuffId: number) => {
    const pending = abyssPendingChoice.value;
    if (!pending) return;
    abyssPendingChoice.value = undefined;
    startAbyssChamber(pending.floor, pending.chamber, towerBuffId);
  };
  // A chamber over, cleared or failed. A clear is settled into its cycle's progress with its first-time rewards paid,
  // And carries the party into the next chamber. A clear whose rewards the bag cannot take, or whose rewards have not
  // Read, is not recorded, and the console names it. Either way the arena and the Benediction's lines end
  const endAbyssChamber = (arena: AbyssArena) => {
    const period = abyssChamberPeriod.value;
    abyssArena.value = undefined;
    abyssChamberPeriod.value = undefined;
    bonusLines.value = [];
    if (!checkIsAbyssChallengeCleared(arena.challenge)) return;
    const cycleKey = getAbyssCycleKey(arena.floor, period);
    if (cycleKey === undefined) {
      console.error(`no Moon Spire period for floor ${arena.floor.index}, so its stars are not recorded`);
      return;
    }
    const rewards = abyssRewards.value;
    // A Moon Spire floor's rewards are the group its period names, and the Corridor's its one fixed group, since the
    // Record holds every group of a floor
    const rewardGroup = checkIsAbyssCorridorFloor(arena.floor) ? ABYSS_CORRIDOR_REWARD_GROUP : period?.rewardGroup;
    const reward = rewards?.floorRewards.find(
      (floorReward) => floorReward.floorIndex === arena.floor.index && floorReward.rewardGroup === rewardGroup,
    );
    if (rewards === undefined || reward === undefined) {
      console.error(`no rewards read for floor ${arena.floor.index}, so its stars are not recorded`);
      return;
    }
    const settlement = settleAbyssClear({
      challenge: arena.challenge,
      chamber: arena.chamber,
      characterIdMemberMap: party.characterIdMemberMap,
      floor: arena.floor,
      inventory: worldSessionStore.inventory,
      itemRooms: worldTablesStore.itemRooms,
      materialDataMap: worldTablesStore.materialDataMap,
      names: worldTablesStore.nameText,
      progress: abyssProgressMap.value.get(cycleKey) ?? {
        chamberIdProgressMap: new Map(),
        claimedRewardIds: new Set(),
      },
      reward,
      rewardItems: rewards.rewardItems,
      wallet: worldSessionStore.wallet,
    });
    if (settlement === undefined) {
      console.error(`the bag has no room for floor ${arena.floor.index}'s rewards, so its clear is not recorded`);
      return;
    }
    setInventory(settlement.inventory);
    setWallet(settlement.wallet);
    abyssProgressMap.value = new Map(abyssProgressMap.value).set(cycleKey, settlement.progress);
    abyssCarry.value = settlement.carry;
  };
  const settleAbyssArena = (arena: AbyssArena) => {
    if (checkIsAbyssChallengeCleared(arena.challenge) || checkIsAbyssChallengeFailed(arena.challenge))
      endAbyssChamber(arena);
    else abyssArena.value = arena;
  };
  // The arena's clock, stepped each frame and when the party falls. The clock counts only while the world is open, and
  // A Party down ends the chamber without its stars
  const stepAbyss = ({ deltaMilliseconds, isPartyDown, isPlaying }: WorldChallengeStep) => {
    const arena = abyssArena.value;
    if (!arena) return;
    if (isPartyDown) {
      endAbyssChamber(arena);
      return;
    }
    if (!isPlaying) return;
    settleAbyssArena(stepAbyssArena(arena, deltaMilliseconds / 1000));
  };
  // The steps, entrance and listeners of a session register as it starts, and the frame, the interactions and the
  // Events are cleared as it stops, so a second session registers them afresh
  const start = (savedProgressMap: ReadonlyMap<string, AbyssProgress>) => {
    areaId = findAreaAt(worldTablesStore.catalogue, ABYSS_ENTRANCE_POSITION.x, ABYSS_ENTRANCE_POSITION.z)?.id ?? "";
    abyssProgressMap.value = new Map(savedProgressMap);
    // A defeat of the camp in play counts toward its half, and the chamber settles when its last enemy falls
    events.on("defeatEnemy", (enemy) => {
      const arena = abyssArena.value;
      if (!arena?.camp || enemy.campId !== arena.camp.id) return;
      settleAbyssArena(defeatAbyssArenaEnemy(arena, enemy.campId));
    });
    // A reaction on an enemy of the camp in play is answered by the chamber's period blessing, on the chamber's clock
    events.on("reactionTriggered", (enemy, reactions) => {
      const arena = abyssArena.value;
      if (!arena?.camp || enemy.campId !== arena.camp.id) return;
      const seconds = getAbyssChamberSeconds(arena.floor.index) - arena.challenge.secondsLeft;
      abyssBlessingState.value = applyAbyssBlessingReaction(
        abyssArenaBlessing.value,
        abyssBlessingState.value,
        enemy.position,
        reactions,
        seconds,
      );
    });
    register(WorldFrameSlot.Abyss, ({ delta }) => {
      stepAbyss({
        deltaMilliseconds: delta * MILLISECONDS_PER_SECOND,
        isPartyDown: false,
        isPlaying: checkIsWorldInPlay() && abyssChoices.value === undefined,
      });
    });
    // The Abyss's entrance opens its screen, with the entry begun
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => id === ABYSS_ENTRANCE_INTERACTABLE_ID,
      order: InteractionDispatchOrder.ActivateAbyssEntrance,
      run: () => {
        openAbyssEntrance();
        worldScreenStore.screenKind = ScreenKind.SpiralAbyss;
      },
    });
  };
  // The arena and the Benediction's lines are the session's, so they end with it. The progress is the save's, and the
  // Next session's start replaces it, so it is kept until then for the save sync to read
  const stop = () => {
    areaId = "";
    isReadingAbyssTables = false;
    abyssEntrancePeriod.value = undefined;
    abyssPendingChoice.value = undefined;
    abyssArena.value = undefined;
    abyssChamberPeriod.value = undefined;
    abyssBlessingState.value = createInitialAbyssBlessingState();
    abyssCarry.value = [];
    bonusLines.value = [];
  };

  return {
    abyssBlessing,
    abyssCamps,
    abyssChoiceChamberIndex,
    abyssChoiceFloorIndex,
    abyssChoices,
    abyssFloorsOffered,
    abyssProgressMap,
    bonusLines,
    chooseAbyssBenediction,
    enterAbyssChamber,
    openAbyssEntrance,
    start,
    stop,
  };
});
