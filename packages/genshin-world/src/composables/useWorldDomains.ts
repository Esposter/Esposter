import type { DomainArena } from "#src/models/domains/DomainArena";
import type { DomainChallengeLevelMap } from "#src/models/domains/DomainChallengeLevelMap";
import type { DomainChallengeRun } from "#src/models/domains/DomainChallengeRun";
import type { DomainDisorderTrigger } from "#src/models/domains/DomainDisorderTrigger";
import type { DomainLevelRow } from "#src/models/domains/DomainLevelRow";
import type { DomainSchedule } from "#src/models/domains/DomainSchedule";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { BlossomClaimOffer } from "#src/models/originalResin/BlossomClaimOffer";
import type { WorldChallengeStep } from "#src/models/world/WorldChallengeStep";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import type { Ref } from "vue";

import { GameDataset } from "#src/models/data/GameDataset";
import { DomainChallengeOutcome } from "#src/models/domains/DomainChallengeOutcome";
import { DomainKind } from "#src/models/domains/DomainKind";
import { domainScheduleSchema } from "#src/models/domains/DomainSchedule";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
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
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldMapStore } from "#src/store/world/map";
import { getResultAsync, getSynchronizedFunction, MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { storeToRefs } from "pinia";
import { computed, shallowRef } from "vue";

// The domain entrances the player has unlocked, the one whose screen is open, and the arena its level runs in. A
// Level's waves spawn one after another at the arena, the defeats of the wave in play count toward the level's target,
// And the challenge ends as the rule says. A clear raises the Petrified Tree the player claims before leaving the
// Domain
export const useWorldDomains = ({
  domainChallengeLevels,
  kitEffectState,
  queueBossAttacks,
  random,
  reviveFallenParty,
}: {
  domainChallengeLevels: Readonly<Ref<DomainChallengeLevelMap>>;
  kitEffectState: KitEffectState;
  // Takes the boss attacks a challenge's step names, which the combat starts in its own frame step
  queueBossAttacks: (attacks: string[]) => void;
  random: () => number;
  // Revives the party where the world's revive places it, ahead of the challenge that the party's fall ends
  reviveFallenParty: () => void;
}) => {
  const worldDomainsStore = useWorldDomainsStore();
  const { clearedDomainIds } = storeToRefs(worldDomainsStore);
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldPartyStore = useWorldPartyStore();
  const { characters } = storeToRefs(worldPartyStore);
  const { party } = worldPartyStore;
  const worldFriendshipStore = useWorldFriendshipStore();
  const { friendshipLevels } = storeToRefs(worldFriendshipStore);
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay, closeScreen } = worldScreenStore;
  const { screenKind } = storeToRefs(worldScreenStore);
  const worldMapStore = useWorldMapStore();
  const { jumpLandmarks, unlockedLandmarks } = storeToRefs(worldMapStore);
  const { jumpTo } = worldMapStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { completedMainQuestIds, rank } = storeToRefs(worldAdventureRankStore);
  const { gainWorldAdventureExp } = worldAdventureRankStore;
  const worldSessionStore = useWorldSessionStore();
  const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
  const { events, getWorldNow, setInventory, setWallet } = worldSessionStore;
  const unlockedDomainEntrances = computed(() =>
    unlockedLandmarks.value.filter((landmark) => checkIsDomainEntranceLandmark(landmark)),
  );
  const domainEntrance = shallowRef<DomainEntranceLandmark>();
  const domainSchedule = shallowRef<DomainSchedule>();
  const domainLevelRows = computed<DomainLevelRow[]>(() =>
    domainSchedule.value && domainEntrance.value
      ? computeDomainLevelRows(
          domainSchedule.value,
          domainChallengeLevels.value[domainEntrance.value.entryId] ?? {},
          rank.value,
          worldNow.value,
        )
      : [],
  );
  // A weekly boss's trounce domain is read from the weekly record, which holds none before a publish, so its schedule
  // Is empty then
  const readDomainSchedule = async (landmark: DomainEntranceLandmark): Promise<DomainSchedule> => {
    if (landmark.domainKind === DomainKind.Trounce) {
      const domains = await readWeeklyBossDomains(worldSessionStore.gameDataBaseUrl);
      return toWeeklyBossSchedule(domains[String(landmark.entryId)] ?? { levels: [] });
    }
    return readGameDataEntry(
      worldSessionStore.gameDataBaseUrl,
      GameDataset.Domains,
      String(landmark.entryId),
      domainScheduleSchema,
    );
  };
  const openDomain = (landmark: DomainEntranceLandmark) => {
    domainEntrance.value = landmark;
    domainSchedule.value = undefined;
    getSynchronizedFunction(() =>
      getResultAsync(() => readDomainSchedule(landmark)).match(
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
  events.on("defeatEnemy", (enemy) => {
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
  });
  // A shield break on the arena's enemy counts toward Stormterror's shield breaks, which the next step takes in
  events.on("shieldBreak", (enemy) => {
    const challenge = domainChallenge.value;
    if (!challenge?.stormterrorFight || enemy.campId !== challenge.camp.id) return;
    domainChallenge.value = { ...challenge, pendingShieldBreaks: challenge.pendingShieldBreaks + 1 };
  });
  // A disorder that triggers on the fight is answered while its challenge runs, its cooldown read off the challenge's
  // Clock, which pauses with the world as the challenge's own does
  const triggerDisorder = (trigger: DomainDisorderTrigger) => {
    const arena = domainArena.value;
    const challenge = domainChallenge.value;
    if (!arena || !challenge) return;
    disorderReadySeconds = triggerDomainDisorder(
      kitEffectState,
      party,
      arena.disorder,
      trigger,
      challenge.elapsedMilliseconds / 1000,
      disorderReadySeconds,
    );
  };
  events.on("partyHealthChanged", ({ healthShare }) => {
    triggerDisorder({ healthShare, kind: "healthChange" });
  });
  events.on("reactionTriggered", (_enemy, reactions) => {
    triggerDisorder({ kind: "reaction", reactions });
  });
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
    if (!checkIsDomainLevelOpen(schedule.kind, scheduledLevel, rank.value, now)) return;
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
    applyDomainDisorder(kitEffectState, party, scheduledLevel.disorder, level.timeLimitSeconds);
    jumpTo(scenePose);
  };
  // The player leaves the arena for the entrance: the tree they have not claimed is forfeited with it
  const leaveDomain = () => {
    const entrance = domainEntrance.value;
    clearDomainDisorders(kitEffectState);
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
  // The challenge's step each frame, which starts the boss attacks a phase's end names once the frame's boss moves run
  register(WorldFrameSlot.Domain, ({ delta }) => {
    queueBossAttacks(
      stepDomainChallenge({
        deltaMilliseconds: delta * MILLISECONDS_PER_SECOND,
        isPartyDown: false,
        isPlaying: checkIsWorldInPlay() && domainClaimOffers.value === undefined,
      }),
    );
  });
  // A weekly boss's first clear, claimed once from the handbook: its talent materials go into the bag, and the claim is
  // Recorded
  const claimWeeklyBossFirstClearReward = (entryId: number) => {
    if (!checkIsWeeklyBossFirstClaimable(clearedDomainIds.value, entryId)) return;
    const claim = claimWeeklyBossFirstClear(clearedDomainIds.value, String(entryId));
    const granted = grantRewardItems(
      wallet.value,
      inventory.value,
      claim.rewards,
      worldSessionStore.nameText,
      worldSessionStore.materialDataMap,
      worldSessionStore.itemRooms,
    );
    if (granted.overflow.length > 0) return;
    setWallet(granted.wallet);
    setInventory(granted.inventory);
    clearedDomainIds.value = claim.clearedDomainIds;
  };
  // A weekly boss's quick challenge reads its schedule, enters the tier the rank reaches and starts the fight there. It
  // Resolves whether a level was entered
  const quickChallengeDomain = (landmark: DomainEntranceLandmark, adventureRank: number, isDomainLocked: boolean) =>
    getResultAsync(() => readDomainSchedule(landmark)).match(
      (schedule) => {
        domainEntrance.value = landmark;
        domainSchedule.value = schedule;
        const dungeonId = computeWeeklyBossQuickChallengeDungeonId(schedule.levels, adventureRank, isDomainLocked);
        if (dungeonId === undefined) return false;
        enterDomain(dungeonId);
        return domainArena.value !== undefined;
      },
      (error) => {
        console.error(error);
        return false;
      },
    );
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
      jumpLandmarks.value.filter((landmark) => checkIsDomainEntranceLandmark(landmark)),
      {
        adventureRank: rank.value,
        clearedDomainIds: clearedDomainIds.value,
        completedMainQuestIds: completedMainQuestIds.value,
        unlockedLandmarkIds: new Set(unlockedLandmarks.value.map(({ id }) => id)),
      },
    ),
  );
  // A locked weekly boss is challenged from the handbook. Its quick challenge enters the domain at the tier the rank
  // Reaches and the world opens once that fight has started
  const challengeWeeklyBoss = async (landmark: DomainEntranceLandmark) => {
    const isEntered = await quickChallengeDomain(
      landmark,
      rank.value,
      !checkIsWeeklyBossEntryOpen(landmark.entryId, completedMainQuestIds.value),
    );
    if (isEntered) closeScreen();
  };
  // Pressing F at the raised tree offers the claims the held resin affords, and offers none where it affords none
  const openDomainTreeClaim = (now: Temporal.Instant) => {
    if (!isDomainTreeRaised.value) return;
    const { offers } = computeBlossomClaimPrompt(
      BlossomKind.Domain,
      0,
      wallet.value,
      inventory.value,
      now,
      worldSessionStore.resinParam,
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
    if (!arena || !isDomainTreeRaised.value || !friendshipLevels.value) return;
    domainClaimOffers.value = undefined;
    // Each claim draws its artifacts apart from the domain's sets before the resin is spent, so a domain with none to
    // Draw from is refused with the resin still held
    const artifacts = Array.from({ length: offer.claimCount }, () =>
      drawDomainArtifacts(arena.treeArtifacts, arena.artifactSetIds, worldSessionStore.reliquarySets, random, {
        artifactMainAffixPools: worldSessionStore.artifactMainAffixPools,
        artifactRarityDataMap: worldSessionStore.artifactRarityDataMap,
      }),
    ).flat();
    const claim = claimPetrifiedTree(
      characters.value,
      friendshipLevels.value,
      party,
      wallet.value,
      inventory.value,
      offer,
      arena.treeRewards,
      random,
      now,
      worldSessionStore.nameText,
      worldSessionStore.materialDataMap,
      worldSessionStore.resinParam,
      worldSessionStore.itemRooms,
    );
    if (!claim) return;
    // Each artifact goes into the bag as an entry of its own with the stats it rolled, so each one keeps its own
    const nextInventory = artifacts.reduce(
      (bag, dropped) =>
        addDroppedItem(
          bag,
          dropped,
          getDroppedItemDefinition(
            dropped.itemId,
            worldSessionStore.nameText,
            worldSessionStore.weaponDataMap,
            worldSessionStore.materialDataMap,
            worldSessionStore.reliquaryPieceEntryMap,
          ),
          worldSessionStore.itemRooms,
        ).inventory,
      claim.inventory,
    );
    setWallet(claim.wallet);
    setInventory(nextInventory);
    characters.value = claim.characters;
    if (claim.adventureExp > 0) gainWorldAdventureExp(claim.adventureExp);
    isDomainTreeRaised.value = false;
  };
  // The leave of a domain and each domain's entrance open the domain screen, and the tree's prompt opens its claim
  registerInteraction({
    kind: InteractionKind.Activate,
    matches: ({ id }) => id === DOMAIN_LEAVE_INTERACTABLE_ID,
    order: InteractionDispatchOrder.ActivateDomainLeave,
    run: () => {
      screenKind.value = ScreenKind.Domain;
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
      screenKind.value = ScreenKind.Domain;
    },
  });
  return {
    challengeWeeklyBoss,
    chooseDomainTreeClaim,
    claimWeeklyBossFirstClearReward,
    closeDomainTreeClaim,
    domainArena,
    domainCamps,
    domainClaimOffers,
    domainEntrance,
    domainLevelRows,
    enterDomain,
    enterDomainLevel,
    handbookDomains,
    isDomainTreeRaised,
    leaveDomain,
    openDomain,
    openDomainTreeClaim,
    partyDownClaim,
    quickChallengeDomain,
    stepDomainChallenge,
    unlockedDomainEntrances,
  };
};
