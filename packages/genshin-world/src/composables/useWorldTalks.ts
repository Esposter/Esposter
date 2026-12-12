import type { Talk } from "#src/models/dialogue/Talk";
import type { GcgLevels } from "#src/models/gcg/GcgLevels";
import type { Interactable } from "#src/models/interaction/Interactable";
import type { OfferingLevel } from "#src/models/offering/OfferingLevel";
import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { QuestRewardItem } from "#src/models/quest/QuestRewardItem";
import type { Resident } from "#src/models/world/Resident";
import type { ResidentBodies } from "#src/models/world/ResidentBodies";
import type { ResidentSpot } from "#src/models/world/ResidentSpot";
import type { findGcgTalkDuelGameId } from "#src/services/gcg/findGcgTalkDuelGameId";
import type { Ref } from "vue";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { getTalkOffers } from "#src/services/dialogue/getTalkOffers";
import { getTalkScreenKind } from "#src/services/dialogue/getTalkScreenKind";
import { getTalkVendorShopId } from "#src/services/dialogue/getTalkVendorShopId";
import { mergeTalks } from "#src/services/dialogue/mergeTalks";
import { checkIsExpeditionTalk } from "#src/services/expedition/checkIsExpeditionTalk";
import { getOfferingProgress } from "#src/services/offering/getOfferingProgress";
import { readResidentBodies } from "#src/services/resident/readResidentBodies";
import { readStandingTalks } from "#src/services/resident/readStandingTalks";
import { StandingTalkTextLoaderMap } from "#src/services/resident/StandingTalkTextLoaderMap";
import { checkIsVendorHourOpen } from "#src/services/shop/checkIsVendorHourOpen";
import { checkIsVendorShopOpen } from "#src/services/shop/checkIsVendorShopOpen";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { storeToRefs } from "pinia";
import { computed, shallowRef } from "vue";

// The talks a resident begins and the talk the world runs, held by id: the quests in progress hold theirs, the quests
// Not Yet started the talks offering them, and the residents their standing talks, read with their words as the world
// Starts. A quest's talk wins a shared id
export const useWorldTalks = ({
  claimKatheryneBonus,
  frostbearingTreeLevels,
  getCardGameExp,
  getGameClockMinutes,
  getResidents,
  getResidentSpot,
  grantRewards,
  offeringProgressMap,
}: {
  // The Katheryne bonus claimed once her expedition talk is had, which the commissions own
  claimKatheryneBonus: () => void;
  // The frostbearing tree's levels, which decide whether its shop is open
  frostbearingTreeLevels: readonly OfferingLevel[];
  // The card game's EXP the player holds, which with the main quests they have finished sets their Player Level
  getCardGameExp: () => number;
  // The world's clock in minutes, read once the world has one, before which no shop opens
  getGameClockMinutes: () => number | undefined;
  getResidents: () => Resident[];
  getResidentSpot: (residentId: string) => ResidentSpot | undefined;
  // What a talk's reward grants, which the quest rewards own
  grantRewards: (rewards: QuestRewardItem[]) => void;
  // The offerings' progress, which decides whether the Souvenir Shop of the frostbearing tree is open
  offeringProgressMap: Readonly<Ref<ReadonlyMap<string, OfferingProgressSave>>>;
}) => {
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldReputationStore = useWorldReputationStore();
  const { reputation, reputationLevel } = storeToRefs(worldReputationStore);
  const { drawReputationOffer } = worldReputationStore;
  const worldShopStore = useWorldShopStore();
  const { setShopId } = worldShopStore;
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const { screenKind } = storeToRefs(worldScreenStore);
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { claimKatheryneRewards } = worldAdventureRankStore;
  const { completedMainQuestIds, rank } = storeToRefs(worldAdventureRankStore);
  const worldQuestsStore = useWorldQuestsStore();
  const { questProgressMap, questsInProgress, questsOffered, questTextMap } = storeToRefs(worldQuestsStore);
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events } = worldSessionStore;
  const talk = shallowRef<Talk>();
  // The game of the card game the resident's talk offers a duel of, if it offers one, and the game being played now
  const talkDuelGameId = shallowRef<number>();
  const gcgGameId = shallowRef<number>();
  const standingTalks = shallowRef<Talk[]>([]);
  const standingTalkTextMap = shallowRef<Readonly<Record<string, string>>>({});
  const residentBodies = shallowRef<ResidentBodies>({});
  // The card game's levels, which open each challenger's duels by the Player Level, and the rule that opens a talk's
  // Duel from them. Both are imported as the levels are read, so the card game's services stay out of the first
  // Screen's static Graph. Until they arrive, or if they cannot be read, no duel is offered
  const gcgLevels = shallowRef<GcgLevels>();
  const gcgDuelRule = shallowRef<typeof findGcgTalkDuelGameId>();
  // The standing talks, their words and the card game's levels are read once the world is ready: a resident's row and
  // A talk need them only once the player is in the world, so the first frame does not wait on them
  worldSessionStore.onWorldReady(() => {
    getSynchronizedFunction(() =>
      getResultAsync(async () => {
        const [{ findGcgTalkDuelGameId: findDuelGameId }, { readGcgLevels }] = await Promise.all([
          import("#src/services/gcg/findGcgTalkDuelGameId"),
          import("#src/services/gcg/readGcgLevels"),
        ]);
        gcgDuelRule.value = findDuelGameId;
        return readGcgLevels(worldTablesStore.gameDataBaseUrl);
      }).match(
        (newGcgLevels) => {
          gcgLevels.value = newGcgLevels;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
    getSynchronizedFunction(() =>
      getResultAsync(() => readStandingTalks(worldTablesStore.gameDataBaseUrl)).match(
        (newStandingTalks) => {
          standingTalks.value = newStandingTalks;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
    getSynchronizedFunction(() =>
      getResultAsync(() =>
        StandingTalkTextLoaderMap[worldTablesStore.language](worldTablesStore.gameDataBaseUrl),
      ).match(
        (newStandingTalkTextMap) => {
          standingTalkTextMap.value = newStandingTalkTextMap;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
  });
  getSynchronizedFunction(() =>
    getResultAsync(() => readResidentBodies(worldTablesStore.gameDataBaseUrl)).match(
      (newResidentBodies) => {
        residentBodies.value = newResidentBodies;
      },
      (error) => {
        console.error(error);
      },
    ),
  )();
  const talkMap = computed(() =>
    mergeTalks(
      [
        ...questsInProgress.value.flatMap(({ talks }) => talks),
        ...questsOffered.value.flatMap(({ offerTalkIds, talks }) =>
          talks.filter(({ id }) => offerTalkIds.includes(id)),
        ),
      ],
      standingTalks.value,
    ),
  );
  // The quests whose talks a resident may be offered: those in progress, and those a talk offers not yet started
  const questsOpen = computed(() => [...questsInProgress.value, ...questsOffered.value]);
  // Every talk's words, the quests' and the standing talks', which name a standing talk's offers by their quest's title
  const talkTextMap = computed(() => ({ ...questTextMap.value, ...standingTalkTextMap.value }));
  // The quest talks the talk running offers on its first line: a standing talk offers each one open to the characters
  // It Is begun on, and a quest's talk offers none
  const talkOffers = computed(() =>
    talk.value && standingTalks.value.includes(talk.value)
      ? getTalkOffers(questsOpen.value, questProgressMap.value, talk.value.npcIds)
      : [],
  );
  // The card game's duel a resident offers from the talk it begins: the duel they are seated at, once the card game
  // Is open and the Player Level has opened that duel's game
  const getTalkDuelGameId = (talkId: string) => {
    const duelGameId = getResidents().find((resident) => resident.talkId === talkId)?.duelGameId;
    if (duelGameId === undefined || !gcgDuelRule.value || !gcgLevels.value) return undefined;
    return gcgDuelRule.value(duelGameId, {
      adventureRank: rank.value,
      cardGameExp: getCardGameExp(),
      completedMainQuestIds: completedMainQuestIds.value,
      levels: gcgLevels.value,
    });
  };
  // A resident is a row only at the spot they are shown at this hour, so one absent from it is no row. F begins their
  // Own talk where the world holds it, else the first quest talk open to them, and a resident with neither is no row
  const residentInteractables = computed<Interactable[]>(() =>
    getResidents().flatMap(({ id, nameTextId, talkId }) => {
      const spot = getResidentSpot(id);
      const residentTalkId = talkMap.value.has(talkId)
        ? talkId
        : (getTalkOffers(questsOpen.value, questProgressMap.value, [id])[0]?.talkId ?? "");
      if (!spot || !residentTalkId) return [];
      const { x, z } = spot.position;
      return [
        {
          bodyType: residentBodies.value[id] || undefined,
          id: residentTalkId,
          kind: InteractionKind.Talk,
          name: worldTablesStore.nameText[nameTextId] ?? "",
          position: { x, y: getGroundHeight(x, z), z },
        },
      ];
    }),
  );
  // A quest's talk chosen on a standing talk's opening line runs in its place, and offers no duel of its own
  const beginTalk = (talkId: string) => {
    talk.value = talkMap.value.get(talkId);
    talkDuelGameId.value = undefined;
  };
  // A talk that ends is a talk-to for the quests in progress, and the world is back under the Traveler
  const endTalk = () => {
    if (talk.value) events.emit("questEvent", { kind: QuestObjectiveKind.TalkTo, targetId: talk.value.id });
    closeScreen();
  };
  // A talk opens the screen its resident's talk is, and Katheryne's opens the expedition screen in place of the talk
  // Once she stands in the world
  const openTalk = (talkId: string) => {
    talk.value = talkMap.value.get(talkId);
    talkDuelGameId.value = getTalkDuelGameId(talkId);
    screenKind.value = getTalkScreenKind(talkId, getResidents());
    if (checkIsExpeditionTalk(talkId, getResidents())) {
      grantRewards(claimKatheryneRewards());
      claimKatheryneBonus();
      screenKind.value = ScreenKind.Expedition;
    }
    const vendorShopId = getTalkVendorShopId(talkId, getResidents()) ?? 0;
    setShopId(vendorShopId);
    // A Souvenir Shop stays closed until its region's offering is at its last level, a day vendor's outside their
    // Hours, and no shop opens before the world's clock is read, so its talk is a dialogue until then
    const gameClockMinutes = getGameClockMinutes();
    if (
      screenKind.value === ScreenKind.Shop &&
      (!checkIsVendorShopOpen(
        vendorShopId,
        getOfferingProgress(offeringProgressMap.value, OfferingKind.FrostbearingTree).level,
        frostbearingTreeLevels,
      ) ||
        gameClockMinutes === undefined ||
        !checkIsVendorHourOpen(vendorShopId, gameClockMinutes))
    )
      screenKind.value = ScreenKind.Dialogue;
    reputationLevel.value = reputation.value.level;
    if (screenKind.value === ScreenKind.Reputation) drawReputationOffer();
  };
  registerInteraction({
    kind: InteractionKind.Talk,
    matches: () => true,
    order: InteractionDispatchOrder.Talk,
    run: ({ id }) => {
      openTalk(id);
    },
  });
  return {
    beginTalk,
    endTalk,
    gcgGameId,
    getTalkDuelGameId,
    residentInteractables,
    talk,
    talkDuelGameId,
    talkMap,
    talkOffers,
    talkTextMap,
  };
};
