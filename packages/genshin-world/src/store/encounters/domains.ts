import type { DomainArena } from "#src/models/domains/DomainArena";
import type { DomainChallengeRun } from "#src/models/domains/DomainChallengeRun";
import type { DomainDisorderTrigger } from "#src/models/domains/DomainDisorderTrigger";
import type { DomainLevelRow } from "#src/models/domains/DomainLevelRow";
import type { DomainSchedule } from "#src/models/domains/DomainSchedule";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { BlossomClaimOffer } from "#src/models/originalResin/BlossomClaimOffer";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { WorldChallengeStep } from "#src/models/world/WorldChallengeStep";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";

import { GameDataset } from "#src/models/data/GameDataset";
import { DomainChallengeOutcome } from "#src/models/domains/DomainChallengeOutcome";
import { DomainKind } from "#src/models/domains/DomainKind";
import { domainScheduleSchema } from "#src/models/domains/DomainSchedule";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { checkIsWeeklyBossEntryOpen } from "#src/services/bosses/checkIsWeeklyBossEntryOpen";
import { checkIsWeeklyBossFirstClaimable } from "#src/services/bosses/checkIsWeeklyBossFirstClaimable";
import { claimWeeklyBossFirstClear } from "#src/services/bosses/claimWeeklyBossFirstClear";
import { computeWeeklyBossQuickChallengeDungeonId } from "#src/services/bosses/computeWeeklyBossQuickChallengeDungeonId";
import { markWeeklyBossTopClear } from "#src/services/bosses/markWeeklyBossTopClear";
import { stepStormterrorFight, STORMTERROR_FIGHT_START } from "#src/services/bosses/stepStormterrorFight";
import { readGameDataEntry } from "#src/services/data/readGameDataEntry";
import { applyDomainDisorder } from "#src/services/domains/applyDomainDisorder";
import { checkIsDomainLevelOpen } from "#src/services/domains/checkIsDomainLevelOpen";
import { claimPetrifiedTree } from "#src/services/domains/claimPetrifiedTree";
import { clearDomainDisorders } from "#src/services/domains/clearDomainDisorders";
import { computeDomainChallengeElapsed } from "#src/services/domains/computeDomainChallengeElapsed";
import { computeDomainLevelRows } from "#src/services/domains/computeDomainLevelRows";
import { computeDomainScenePose } from "#src/services/domains/computeDomainScenePose";
import { computeDomainWaveAfterDefeat } from "#src/services/domains/computeDomainWaveAfterDefeat";
import { DOMAIN_LEAVE_INTERACTABLE_ID, DOMAIN_TREE_INTERACTABLE_ID } from "#src/services/domains/constants";
import { createDomainArenaCamp } from "#src/services/domains/createDomainArenaCamp";
import { drawDomainArtifacts } from "#src/services/domains/drawDomainArtifacts";
import { readWeeklyBossDomains } from "#src/services/domains/readWeeklyBossDomains";
import { resolveDomainChallenge } from "#src/services/domains/resolveDomainChallenge";
import { toWeeklyBossSchedule } from "#src/services/domains/toWeeklyBossSchedule";
import { triggerDomainDisorder } from "#src/services/domains/triggerDomainDisorder";
import { toHandbookDomains } from "#src/services/handbook/toHandbookDomains";
import { addDroppedItem } from "#src/services/inventory/addDroppedItem";
import { getDroppedItemDefinition } from "#src/services/inventory/getDroppedItemDefinition";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { computeBlossomClaimPrompt } from "#src/services/originalResin/computeBlossomClaimPrompt";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";
import { checkIsDomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldMapStore } from "#src/store/world/map";
import { getSynchronizedFunction, MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The domains the player has cleared are kept by id, with the weekly bosses' top clears and first claims beside them.
// The domain entrances the player has unlocked, the one whose screen is open, and the arena its level runs in.
// A Level's waves spawn one after another at the arena, and the defeats of the wave in play count toward its target.
// The challenge ends as the rule says. A clear raises the Petrified Tree the player claims before leaving the Domain.
// The session starts it with the save's cleared domains and rebuilds its own state.
// The save collects the cleared domains as they change
export const useWorldDomainsStore = defineStore("world/domains", () => {
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { gainWorldAdventureExp } = worldAdventureRankStore;
  const worldCombatStore = useWorldCombatStore();
  // The combat's kit context is rebuilt in place as each session starts, so the store reads its effects and its random
  // Source through it at each use, never at setup
  const { kitContext, queueBossAttacks, reviveFallenParty } = worldCombatStore;
  const worldFrameStore = useWorldFrameStore();
  const { register: registerFrameStep } = worldFrameStore;
  const worldFriendshipStore = useWorldFriendshipStore();
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldMapStore = useWorldMapStore();
  const { jumpTo } = worldMapStore;
  const worldPartyDownStore = useWorldPartyDownStore();
  const { register: registerPartyDown } = worldPartyDownStore;
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldRecordsStore = useWorldRecordsStore();
  const worldSaveStore = useWorldSaveStore();
  const { register: registerSave } = worldSaveStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay, closeScreen } = worldScreenStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, getWorldNow, runInSession, setInventory, setWallet } = worldSessionStore;
  const clearedDomainIds = shallowRef<ReadonlySet<string>>(new Set());
  const random = () => kitContext.random();
  const domainChallengeLevels = computed(() => worldRecordsStore.records.domainChallengeLevels ?? {});
  const unlockedDomainEntrances = computed(() =>
    worldMapStore.unlockedLandmarks.filter((landmark) => checkIsDomainEntranceLandmark(landmark)),
  );
  const domainEntrance = shallowRef<DomainEntranceLandmark>();
  const domainSchedule = shallowRef<DomainSchedule>();
  const domainLevelRows = computed<DomainLevelRow[]>(() =>
    domainSchedule.value && domainEntrance.value
      ? computeDomainLevelRows(
          domainSchedule.value,
          domainChallengeLevels.value[domainEntrance.value.entryId] ?? {},
          worldAdventureRankStore.rank,
          worldSessionStore.worldNow,
        )
      : [],
  );
  // A weekly boss's trounce domain is read from the weekly record, which holds none before a publish, so its schedule
  // Is empty then
  const readDomainSchedule = async (landmark: DomainEntranceLandmark): Promise<DomainSchedule> => {
    if (landmark.domainKind === DomainKind.Trounce) {
      const domains = await readWeeklyBossDomains(worldTablesStore.gameDataBaseUrl);
      return toWeeklyBossSchedule(domains[String(landmark.entryId)] ?? { levels: [] });
    }
    return readGameDataEntry(
      worldTablesStore.gameDataBaseUrl,
      GameDataset.Domains,
      String(landmark.entryId),
      domainScheduleSchema,
    );
  };
  const openDomain = (landmark: DomainEntranceLandmark) => {
    domainEntrance.value = landmark;
    domainSchedule.value = undefined;
    getSynchronizedFunction(() =>
      runInSession(
        () => readDomainSchedule(landmark),
        (schedule) => {
          if (domainEntrance.value?.id === landmark.id) domainSchedule.value = schedule;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
  };

  const domainArena = shallowRef<DomainArena>();
  const domainChallenge = shallowRef<DomainChallengeRun>();
  // The seconds a triggered disorder may trigger again from, read off the challenge's clock and reset as each arena is
  // Entered
  let disorderReadySeconds = 0;
  // Whether a clear has raised the Petrified Tree the player has not claimed yet
  const isDomainTreeRaised = shallowRef(false);
  const domainClaimOffers = shallowRef<BlossomClaimOffer[]>();
  // The camp of the wave in play, which the enemies spawn while the challenge runs
  const domainCamps = computed(() => (domainChallenge.value ? [domainChallenge.value.camp] : []));
  const spawnWaveCamp = (arena: DomainArena, waveIndex: number) =>
    createDomainArenaCamp(
      arena.areaId,
      `domain-${arena.entryId}-${arena.startedAt}-${waveIndex}`,
      arena.center,
      arena.level.waves[waveIndex] ?? [],
      arena.enemyLevel,
      random,
    );
  // A defeat of the wave in play counts toward the level, and the wave that follows spawns when the wave's last enemy
  // Falls
  const countDomainDefeat = (enemy: Enemy) => {
    const arena = domainArena.value;
    const challenge = domainChallenge.value;
    if (!arena || !challenge || enemy.campId !== challenge.camp.id) return;
    const defeats = challenge.defeats + 1;
    const defeatsInWave = challenge.defeatsInWave + 1;
    const waveIndex = computeDomainWaveAfterDefeat(arena.level.waves, challenge.waveIndex, defeatsInWave);
    if (waveIndex === challenge.waveIndex) {
      domainChallenge.value = { ...challenge, defeats, defeatsInWave };
      return;
    }
    domainChallenge.value = {
      ...challenge,
      camp: spawnWaveCamp(arena, waveIndex),
      defeats,
      defeatsInWave: 0,
      waveIndex,
    };
  };
  // A shield break on the arena's enemy counts toward Stormterror's shield breaks, which the next step takes in
  const countDomainShieldBreak = (enemy: Enemy) => {
    const challenge = domainChallenge.value;
    if (!challenge?.stormterrorFight || enemy.campId !== challenge.camp.id) return;
    domainChallenge.value = { ...challenge, pendingShieldBreaks: challenge.pendingShieldBreaks + 1 };
  };
  // A disorder that triggers on the fight is answered while its challenge runs, its cooldown read off the challenge's
  // Clock, which pauses with the world as the challenge's own does
  const triggerDisorder = (trigger: DomainDisorderTrigger) => {
    const arena = domainArena.value;
    const challenge = domainChallenge.value;
    if (!arena || !challenge) return;
    disorderReadySeconds = triggerDomainDisorder(
      kitContext.kitEffectState,
      party,
      arena.disorder,
      trigger,
      challenge.elapsedMilliseconds / 1000,
      disorderReadySeconds,
    );
  };
  // A level entered from the screen fades into its stand-in arena beside the entrance, where its first wave spawns. A
  // Level with no challenge data or closed at the moment does not enter, and an arena already entered is not entered
  // Again
  const enterDomain = (dungeonId: number) => {
    const entrance = domainEntrance.value;
    const schedule = domainSchedule.value;
    if (domainArena.value || !entrance || !schedule) return;
    const scheduledLevel = schedule.levels.find((level) => level.dungeonId === dungeonId);
    const level = scheduledLevel && domainChallengeLevels.value[entrance.entryId]?.[scheduledLevel.recommendedRank];
    if (!scheduledLevel || !level) return;
    const now = getWorldNow();
    // The row the player pressed was read at the world's clock, which can be a minute behind a reset that has passed
    // Since
    if (!checkIsDomainLevelOpen(schedule.kind, scheduledLevel, worldAdventureRankStore.rank, now)) return;
    const scenePose = computeDomainScenePose(entrance.arrival);
    const arena: DomainArena = {
      areaId: entrance.areaId,
      artifactSetIds: schedule.artifactSetIds,
      center: scenePose.point,
      disorder: scheduledLevel.disorder,
      domainKind: entrance.domainKind,
      enemyLevel: scheduledLevel.enemyLevel,
      entryId: entrance.entryId,
      isTopTier:
        scheduledLevel.recommendedRank >= Math.max(...schedule.levels.map(({ recommendedRank }) => recommendedRank)),
      level,
      startedAt: now.epochMilliseconds,
      treeArtifacts: scheduledLevel.treeArtifacts,
      treeRewards: scheduledLevel.treeRewards,
    };
    domainArena.value = arena;
    const isStormterrorArena = level.waves
      .flat()
      .some(({ enemyKindId }) => enemyKindId === EnemyKindId.StormterrorDvalin);
    domainChallenge.value = {
      camp: spawnWaveCamp(arena, 0),
      defeats: 0,
      defeatsInWave: 0,
      elapsedMilliseconds: 0,
      pendingShieldBreaks: 0,
      stormterrorFight: isStormterrorArena ? STORMTERROR_FIGHT_START : undefined,
      waveIndex: 0,
    };
    disorderReadySeconds = 0;
    applyDomainDisorder(kitContext.kitEffectState, party, scheduledLevel.disorder, level.timeLimitSeconds);
    jumpTo(scenePose);
  };
  // The player leaves the arena for the entrance: the tree they have not claimed is forfeited with it
  const leaveDomain = () => {
    const entrance = domainEntrance.value;
    clearDomainDisorders(kitContext.kitEffectState);
    domainArena.value = undefined;
    domainChallenge.value = undefined;
    isDomainTreeRaised.value = false;
    domainClaimOffers.value = undefined;
    if (entrance) jumpTo(computeJumpPose(entrance));
  };
  // The challenge's step, each frame and when the party falls. The clock counts only while the world is open. A clear
  // Raises the tree and keeps the player in the arena, while a timed-out or wiped run returns the player to the
  // Entrance
  const stepDomainChallenge = ({ deltaMilliseconds, isPartyDown, isPlaying }: WorldChallengeStep): string[] => {
    const arena = domainArena.value;
    if (!arena) return [];
    const challenge = domainChallenge.value;
    if (!challenge) {
      if (isPartyDown) leaveDomain();
      return [];
    }
    const elapsedMilliseconds = computeDomainChallengeElapsed(
      challenge.elapsedMilliseconds,
      deltaMilliseconds,
      isPlaying,
    );
    // Stormterror's fight counts the same clock as the level, and takes in the shield breaks counted since the last
    // Step
    const stormterrorStep = challenge.stormterrorFight
      ? stepStormterrorFight(
          challenge.stormterrorFight,
          (elapsedMilliseconds - challenge.elapsedMilliseconds) / 1000,
          challenge.pendingShieldBreaks,
        )
      : undefined;
    const outcome = resolveDomainChallenge(
      {
        defeats: challenge.defeats,
        defeatTarget: arena.level.defeatTarget,
        elapsedMilliseconds,
        timeLimitMilliseconds: arena.level.timeLimitSeconds * 1000,
      },
      { isPartyDown },
    );
    if (outcome === DomainChallengeOutcome.Running) {
      domainChallenge.value = {
        ...challenge,
        elapsedMilliseconds,
        pendingShieldBreaks: 0,
        stormterrorFight: stormterrorStep?.fight,
      };
      return stormterrorStep?.transitionAttacks ?? [];
    }
    if (outcome === DomainChallengeOutcome.Cleared) {
      domainChallenge.value = undefined;
      // A weekly boss's defeat leaves its weekly blossom where it fell, so its trounce domain raises no tree. Its
      // Highest tier's clear marks the boss's first clear to claim in the handbook
      isDomainTreeRaised.value = arena.domainKind !== DomainKind.Trounce;
      if (arena.domainKind === DomainKind.Trounce && arena.isTopTier)
        clearedDomainIds.value = markWeeklyBossTopClear(clearedDomainIds.value, arena.entryId);
      return [];
    }
    leaveDomain();
    return [];
  };
  // A party's fall inside the arena revives the party first, so the jump to the nearest waypoint comes before the leave
  // To the entrance, which is where the player lands. Outside the arena the fall is not this claim's
  const partyDownClaim = () => {
    if (!domainArena.value) return false;
    reviveFallenParty();
    stepDomainChallenge({ deltaMilliseconds: 0, isPartyDown: true, isPlaying: false });
    return true;
  };
  // A weekly boss's first clear, claimed once from the handbook: its talent materials go into the bag, and the claim is
  // Recorded
  const claimWeeklyBossFirstClearReward = (entryId: number) => {
    if (!checkIsWeeklyBossFirstClaimable(clearedDomainIds.value, entryId)) return;
    const claim = claimWeeklyBossFirstClear(clearedDomainIds.value, String(entryId));
    const granted = grantRewardItems(
      worldSessionStore.wallet,
      worldSessionStore.inventory,
      claim.rewards,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
    );
    if (granted.overflow.length > 0) return;
    setWallet(granted.wallet);
    setInventory(granted.inventory);
    clearedDomainIds.value = claim.clearedDomainIds;
  };
  // A weekly boss's quick challenge reads its schedule, enters the tier the rank reaches and starts the fight there. It
  // Resolves whether a level was entered
  const quickChallengeDomain = async (
    landmark: DomainEntranceLandmark,
    adventureRank: number,
    isDomainLocked: boolean,
  ) => {
    let isEntered = false;
    await runInSession(
      () => readDomainSchedule(landmark),
      (schedule) => {
        domainEntrance.value = landmark;
        domainSchedule.value = schedule;
        const dungeonId = computeWeeklyBossQuickChallengeDungeonId(schedule.levels, adventureRank, isDomainLocked);
        if (dungeonId === undefined) return;
        enterDomain(dungeonId);
        isEntered = domainArena.value !== undefined;
      },
      (error) => {
        console.error(error);
      },
    );
    return isEntered;
  };
  // A level entered from a domain's screen leaves the screen for the world, where its challenge begins at the stand-in
  // Arena
  const enterDomainLevel = (dungeonId: number) => {
    closeScreen();
    enterDomain(dungeonId);
  };
  // The Domains tab lists every domain entrance the map has, the locked and the unlocked alike, each with what the
  // Player can do
  const handbookDomains = computed(() =>
    toHandbookDomains(
      worldMapStore.jumpLandmarks.filter((landmark) => checkIsDomainEntranceLandmark(landmark)),
      {
        adventureRank: worldAdventureRankStore.rank,
        clearedDomainIds: clearedDomainIds.value,
        completedMainQuestIds: worldAdventureRankStore.completedMainQuestIds,
        unlockedLandmarkIds: new Set(worldMapStore.unlockedLandmarks.map(({ id }) => id)),
      },
    ),
  );
  // A locked weekly boss is challenged from the handbook. Its quick challenge enters the domain at the tier the rank
  // Reaches and the world opens once that fight has started
  const challengeWeeklyBoss = async (landmark: DomainEntranceLandmark) => {
    const isEntered = await quickChallengeDomain(
      landmark,
      worldAdventureRankStore.rank,
      !checkIsWeeklyBossEntryOpen(landmark.entryId, worldAdventureRankStore.completedMainQuestIds),
    );
    if (isEntered) closeScreen();
  };
  // Pressing F at the raised tree offers the claims the held resin affords, and offers none where it affords none
  const openDomainTreeClaim = (now: Temporal.Instant) => {
    if (!isDomainTreeRaised.value) return;
    const { offers } = computeBlossomClaimPrompt(
      BlossomKind.Domain,
      0,
      worldSessionStore.wallet,
      worldSessionStore.inventory,
      now,
      worldTablesStore.resinParam,
    );
    domainClaimOffers.value = offers.length > 0 ? offers : undefined;
  };
  const closeDomainTreeClaim = () => {
    domainClaimOffers.value = undefined;
  };
  // Choosing a claim spends its resin and grants the tree's items. The tree is claimed once, by the offer's claims
  const chooseDomainTreeClaim = (offer: BlossomClaimOffer, now: Temporal.Instant) => {
    const arena = domainArena.value;
    // A claim waits until the Friendship levels load, since its Companionship EXP has no top to stop at without them
    const friendshipLevels = worldFriendshipStore.friendshipLevels;
    if (!arena || !isDomainTreeRaised.value || !friendshipLevels) return;
    domainClaimOffers.value = undefined;
    // Each claim draws its artifacts apart from the domain's sets before the resin is spent, so a domain with none to
    // Draw from is refused with the resin still held
    const artifacts = Array.from({ length: offer.claimCount }, () =>
      drawDomainArtifacts(arena.treeArtifacts, arena.artifactSetIds, worldTablesStore.reliquarySets, random, {
        artifactMainAffixPools: worldTablesStore.artifactMainAffixPools,
        artifactRarityDataMap: worldTablesStore.artifactRarityDataMap,
      }),
    ).flat();
    const claim = claimPetrifiedTree(
      worldPartyStore.characters,
      friendshipLevels,
      party,
      worldSessionStore.wallet,
      worldSessionStore.inventory,
      offer,
      arena.treeRewards,
      random,
      now,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.resinParam,
      worldTablesStore.itemRooms,
    );
    if (!claim) return;
    // Each artifact goes into the bag as an entry of its own with the stats it rolled, so each one keeps its own.
    // An artifact the bag has no room for refuses the claim, the resin still held, as a claim with no artifact to
    // Draw does
    let nextInventory = claim.inventory;
    let artifactOverflow = 0;
    for (const dropped of artifacts) {
      const addition = addDroppedItem(
        nextInventory,
        dropped,
        getDroppedItemDefinition(
          dropped.itemId,
          worldTablesStore.nameText,
          worldTablesStore.statTables.weaponDataMap,
          worldTablesStore.materialDataMap,
          worldTablesStore.reliquaryPieceEntryMap,
        ),
        worldTablesStore.itemRooms,
      );
      nextInventory = addition.inventory;
      artifactOverflow += addition.overflow;
    }
    if (artifactOverflow > 0) return;
    setWallet(claim.wallet);
    setInventory(nextInventory);
    worldPartyStore.characters = claim.characters;
    if (claim.adventureExp > 0) gainWorldAdventureExp(claim.adventureExp);
    isDomainTreeRaised.value = false;
  };
  // Saves the domains the player has cleared, as the save collects them
  const toSave = (): Pick<GenshinSave, "clearedDomains"> => ({ clearedDomains: [...clearedDomainIds.value] });
  registerSave(toSave);
  // The session's start: the save's cleared domains, and the session's own state reset in place, since this store
  // Outlives a session. Its frame step, its interactions, its party-down claim and its events register here too, the
  // Frame, the interaction and the party-down store clearing theirs as each stops and the session clearing its events
  const start = (savedState: Pick<GenshinSaveState, "clearedDomainIds">) => {
    clearedDomainIds.value = savedState.clearedDomainIds;
    domainEntrance.value = undefined;
    domainSchedule.value = undefined;
    domainArena.value = undefined;
    domainChallenge.value = undefined;
    disorderReadySeconds = 0;
    isDomainTreeRaised.value = false;
    domainClaimOffers.value = undefined;
    // The challenge's step, each frame and when the party falls. The clock counts only while the world is open. The
    // Boss attacks a phase's end names are queued for the combat, which starts them once the frame's boss moves run
    registerFrameStep(WorldFrameSlot.Domain, ({ delta }) => {
      queueBossAttacks(
        stepDomainChallenge({
          deltaMilliseconds: delta * MILLISECONDS_PER_SECOND,
          isPartyDown: false,
          isPlaying: checkIsWorldInPlay() && domainClaimOffers.value === undefined,
        }),
      );
    });
    registerPartyDown(PartyDownClaimOrder.Domain, partyDownClaim);
    // A defeat, a shield break, a disorder's trigger and a reaction reach the challenge through the session's events
    events.on("defeatEnemy", countDomainDefeat);
    events.on("shieldBreak", countDomainShieldBreak);
    events.on("partyHealthChanged", ({ healthShare }) => {
      triggerDisorder({ healthShare, kind: "healthChange" });
    });
    events.on("reactionTriggered", (_enemy, reactions) => {
      triggerDisorder({ kind: "reaction", reactions });
    });
    // The leave of a domain and each domain's entrance open the domain screen, and the tree's prompt opens its claim
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => id === DOMAIN_LEAVE_INTERACTABLE_ID,
      order: InteractionDispatchOrder.ActivateDomainLeave,
      run: () => {
        worldScreenStore.screenKind = ScreenKind.Domain;
      },
    });
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => id === DOMAIN_TREE_INTERACTABLE_ID,
      order: InteractionDispatchOrder.ActivateDomainTree,
      run: () => {
        openDomainTreeClaim(getWorldNow());
      },
    });
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => unlockedDomainEntrances.value.find((landmark) => landmark.id === id),
      order: InteractionDispatchOrder.ActivateDomainEntrance,
      run: (_interactable, domainEntranceLandmark) => {
        openDomain(domainEntranceLandmark);
        worldScreenStore.screenKind = ScreenKind.Domain;
      },
    });
  };
  const stop = () => {
    clearedDomainIds.value = new Set();
  };
  return {
    challengeWeeklyBoss,
    chooseDomainTreeClaim,
    claimWeeklyBossFirstClearReward,
    clearedDomainIds,
    closeDomainTreeClaim,
    domainArena,
    domainCamps,
    domainClaimOffers,
    domainLevelRows,
    enterDomain,
    enterDomainLevel,
    handbookDomains,
    isDomainTreeRaised,
    leaveDomain,
    openDomain,
    quickChallengeDomain,
    start,
    stepDomainChallenge,
    stop,
    unlockedDomainEntrances,
  };
});
