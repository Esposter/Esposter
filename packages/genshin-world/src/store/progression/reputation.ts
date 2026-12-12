import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";
import type { ReputationBountyHunt } from "#src/models/reputation/ReputationBountyHunt";
import type { ReputationCity } from "#src/models/reputation/ReputationCity";
import type { ReputationProgress } from "#src/models/reputation/ReputationProgress";
import type { ReputationRequest } from "#src/models/reputation/ReputationRequest";
import type { ReputationReward } from "#src/models/reputation/ReputationReward";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import { ReputationRequestQuestIds } from "#src/models/quest/QuestId";
import { ReputationBountyOffer } from "#src/models/reputation/ReputationBountyOffer";
import { computeBountyTrailEnds } from "#src/services/elementalSight/computeBountyTrailEnds";
import { getWalletCurrency } from "#src/services/inventory/getWalletCurrency";
import { addReputationExp } from "#src/services/reputation/addReputationExp";
import { claimWeeklyReputationBounty } from "#src/services/reputation/claimWeeklyReputationBounty";
import { REPUTATION_OFFER_FIRST_LEVEL } from "#src/services/reputation/constants";
import { createReputationBountyCamp } from "#src/services/reputation/createReputationBountyCamp";
import { defeatReputationBountyTarget } from "#src/services/reputation/defeatReputationBountyTarget";
import { getFinishedReputationRewards } from "#src/services/reputation/getFinishedReputationRewards";
import { getReputationRequestBindings } from "#src/services/reputation/getReputationRequestBindings";
import { offerReputationRequest } from "#src/services/reputation/offerReputationRequest";
import { readMondstadtReputation } from "#src/services/reputation/readMondstadtReputation";
import { readReputationFunctionTextIds } from "#src/services/reputation/readReputationFunctionTextIds";
import { recordWeeklyReputationClaim } from "#src/services/reputation/recordWeeklyReputationClaim";
import { takeReputationBounty } from "#src/services/reputation/takeReputationBounty";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import {
  getResultAsync,
  getSynchronizedFunction,
  InvalidOperationError,
  Operation,
  takeRandom,
} from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef, watch } from "vue";

// Mondstadt's Reputation: the level and EXP the player holds, the city's levels, bounties and requests read as the
// World opens, and the bounty and request claims the week holds. A reward pays its EXP at the city's levels and its
// Items into the Wallet, and a finished quest pays the Reputation request or Reputation quest it is, once. The bounty
// Taken hunts until its claim pays, and the request waits on the bounty. The session starts it after the session,
// Adventure rank and quests stores, and stops it as it unmounts
export const useWorldReputationStore = defineStore("world/reputation", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, getWorldNow, setWallet } = worldSessionStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const worldQuestsStore = useWorldQuestsStore();
  const { acceptQuest } = worldQuestsStore;
  const reputation = shallowRef<ReputationProgress>({ exp: 0, level: 1 });
  // The level the Reputation screen shows, which its slider moves, and which the world sets back to the player's level
  // Each time the screen opens
  const reputationLevel = shallowRef(1);
  // Mondstadt's Reputation, read as the world opens: its levels, bounties and requests, and the exploration thresholds
  // A statue's unlock can pass
  const reputationCity = shallowRef<ReputationCity>();
  // The text id of each function's name by its function id, read with the city and held beside it
  const reputationFunctionTextIds = shallowRef<Readonly<Record<number, string>>>({});
  // The request claims the week holds, the newest the limit's size: the keeper offers no request past the limit, and a
  // Request taken before it still pays when it finishes
  const requestClaimedAts = shallowRef<readonly Temporal.Instant[]>([]);
  // The bounty taken and not yet claimed, and the moments of the bounty claims the week holds
  const bountyHunt = shallowRef<ReputationBountyHunt>();
  const bountyClaimedAts = shallowRef<readonly Temporal.Instant[]>([]);
  // The camp of the taken bounty while its target stands, made from the hunt once at the world level held then, so the
  // Enemy stays put as the hunt changes
  const bountyCamp = shallowRef<EnemyCamp>();
  const bountyCamps = computed<EnemyCamp[]>(() =>
    bountyCamp.value && bountyHunt.value && !bountyHunt.value.isTargetDefeated ? [bountyCamp.value] : [],
  );
  // The ends the sight leads a trail to, the spot of each target standing in the world
  const bountyTrailEnds = computed(() => computeBountyTrailEnds(bountyCamps.value));
  // The request the keeper offers as her screen opens, drawn from the requests the world carries that the player has
  // Not started, not kept with the save, and none past the week's request limit: a provisional rule until the weekly
  // Refresh is read
  const reputationOffer = shallowRef<ReputationRequest>();
  // The request waits while a taken bounty hunts, and is offered once the bounty is claimed
  const reputationRequestOffer = computed(() => (bountyHunt.value ? undefined : reputationOffer.value));
  const reputationOfferTitle = computed(() => {
    const request = reputationRequestOffer.value;
    const quest = request && worldQuestsStore.quests.find(({ id }) => id === String(request.questId));
    return quest ? worldQuestsStore.questTextMap[quest.titleTextId] : undefined;
  });
  const reputationBountyOffer = computed(() => {
    if (bountyHunt.value) return bountyHunt.value.isTargetDefeated ? ReputationBountyOffer.Claim : undefined;
    return reputation.value.level >= REPUTATION_OFFER_FIRST_LEVEL && (reputationCity.value?.bounties.length ?? 0) > 0
      ? ReputationBountyOffer.Offer
      : undefined;
  });
  // A Reputation reward pays its EXP at the city's levels and its items into the wallet, the one payment both the
  // Exploration thresholds and the finished requests make
  const payReputationReward = ({ exp, items }: ReputationReward) => {
    if (!reputationCity.value) return;
    reputation.value = addReputationExp(reputation.value, exp, reputationCity.value.levels);
    const nextWallet = { ...worldSessionStore.wallet };
    for (const { count, id } of items) {
      const currency = getWalletCurrency(id);
      if (currency === undefined) throw new InvalidOperationError(Operation.Update, "reputation reward", String(id));
      nextWallet[currency] += count;
    }
    setWallet(nextWallet);
  };
  // A request's reward pays once it finishes, past the week's limit too: the limit is held at the keeper's offer, so a
  // Request taken before the limit is not withheld, and its claim is recorded with the week's
  const payRequestReward = (reward: ReputationReward) => {
    requestClaimedAts.value = recordWeeklyReputationClaim(requestClaimedAts.value, getWorldNow());
    payReputationReward(reward);
  };
  // Takes one of the nation's bounties at random into a hunt, unless one is in progress
  const takeBounty = (random: () => number) => {
    const city = reputationCity.value;
    if (!city || bountyHunt.value || city.bounties.length === 0) return;
    const bounty = takeRandom(city.bounties, random);
    const hunt = takeReputationBounty(city, reputation.value.level, bounty.id, random());
    if (!hunt) return;
    bountyHunt.value = hunt;
    bountyCamp.value = createReputationBountyCamp(hunt, worldAdventureRankStore.worldLevel);
  };
  // The claim pays the bounty's reward once its target is defeated and the week's limit is not reached, and ends the
  // Hunt
  const claimBounty = () => {
    const city = reputationCity.value;
    const claim =
      city && bountyHunt.value
        ? claimWeeklyReputationBounty(city, bountyHunt.value, bountyClaimedAts.value, getWorldNow())
        : undefined;
    if (!claim) return;
    payReputationReward(claim.reward);
    bountyClaimedAts.value = claim.claimedAts;
    bountyHunt.value = undefined;
    bountyCamp.value = undefined;
  };
  const drawReputationOffer = () => {
    if (!reputationCity.value) return;
    const offerableQuestIds = ReputationRequestQuestIds.filter(
      (questId) => !worldQuestsStore.questProgressMap.has(questId),
    );
    reputationOffer.value = offerReputationRequest(
      reputationCity.value,
      reputation.value.level,
      Math.random(),
      offerableQuestIds,
      requestClaimedAts.value,
      getWorldNow(),
    );
  };
  const acceptReputationRequest = () => {
    if (!reputationRequestOffer.value) return;
    acceptQuest(String(reputationRequestOffer.value.questId));
    reputationOffer.value = undefined;
  };
  // Accepting the offer claims the bounty hunted, takes the bounty offered, or starts the request, whose quest the
  // World then runs as any other
  const acceptReputationOffer = (random: () => number) => {
    if (reputationBountyOffer.value === ReputationBountyOffer.Claim) claimBounty();
    else if (reputationBountyOffer.value === ReputationBountyOffer.Offer) takeBounty(random);
    else acceptReputationRequest();
  };
  // A finished quest pays the Reputation request or Reputation quest it is, once: the event is emitted on the move
  // That finishes it, and each request binds its quest once, so a quest the groups repeat pays its first row's
  // Reward. A quest finished before the Reputation has loaded is paid once it has, as the event is not emitted again
  let unpaidQuestFinishes: ((city: ReputationCity) => void)[] = [];
  let stopCityWatch: (() => void) | undefined;
  const start = (saved: {
    bountyClaimedAts: readonly Temporal.Instant[];
    bountyHunt?: ReputationBountyHunt | undefined;
    reputation: ReputationProgress;
    requestClaimedAts: readonly Temporal.Instant[];
  }) => {
    reputation.value = saved.reputation;
    reputationLevel.value = saved.reputation.level;
    requestClaimedAts.value = saved.requestClaimedAts;
    bountyClaimedAts.value = saved.bountyClaimedAts;
    bountyHunt.value = saved.bountyHunt;
    bountyCamp.value =
      saved.bountyHunt && !saved.bountyHunt.isTargetDefeated
        ? createReputationBountyCamp(saved.bountyHunt, worldAdventureRankStore.worldLevel)
        : undefined;
    stopCityWatch = watch(reputationCity, (city) => {
      if (!city) return;
      const pendingQuestFinishes = unpaidQuestFinishes;
      unpaidQuestFinishes = [];
      for (const payQuestFinish of pendingQuestFinishes) payQuestFinish(city);
    });
    events.on("defeatEnemy", (enemy) => {
      if (bountyHunt.value) bountyHunt.value = defeatReputationBountyTarget(bountyHunt.value, enemy.campId);
    });
    events.on("finishQuest", (quest, progress, nextProgress) => {
      const payQuestFinish = (city: ReputationCity) => {
        for (const reward of getFinishedReputationRewards(quest, progress, nextProgress, city.quests))
          payReputationReward(reward);
        const requestBindings = getReputationRequestBindings(city.requests);
        for (const reward of getFinishedReputationRewards(quest, progress, nextProgress, requestBindings))
          payRequestReward(reward);
      };
      if (reputationCity.value) payQuestFinish(reputationCity.value);
      else unpaidQuestFinishes.push(payQuestFinish);
    });
    getSynchronizedFunction(() =>
      getResultAsync(() =>
        Promise.all([
          readMondstadtReputation(worldTablesStore.gameDataBaseUrl),
          readReputationFunctionTextIds(worldTablesStore.gameDataBaseUrl),
        ]),
      ).match(
        ([city, functionTextIds]) => {
          reputationCity.value = city;
          reputationFunctionTextIds.value = functionTextIds;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
  };
  const stop = () => {
    stopCityWatch?.();
    stopCityWatch = undefined;
    reputation.value = { exp: 0, level: 1 };
    reputationLevel.value = 1;
    reputationCity.value = undefined;
    reputationFunctionTextIds.value = {};
    requestClaimedAts.value = [];
    reputationOffer.value = undefined;
    bountyClaimedAts.value = [];
    bountyHunt.value = undefined;
    bountyCamp.value = undefined;
    unpaidQuestFinishes = [];
  };
  // The Reputation, its request and bounty claims, and the bounty hunt held, as the save holds them
  const toSave = (): Partial<Pick<GenshinSave, "reputationBountyHunt">> &
    Pick<GenshinSave, "reputation" | "reputationBountyClaimedAts" | "reputationRequestClaimedAts"> => ({
    reputation: reputation.value,
    reputationBountyClaimedAts: bountyClaimedAts.value.map((claimedAt) => claimedAt.toString()),
    reputationRequestClaimedAts: requestClaimedAts.value.map((claimedAt) => claimedAt.toString()),
    ...(bountyHunt.value && { reputationBountyHunt: bountyHunt.value }),
  });

  register(toSave);
  return {
    acceptReputationOffer,
    bountyCamps,
    bountyClaimedAts,
    bountyHunt,
    bountyTrailEnds,
    drawReputationOffer,
    payReputationReward,
    reputation,
    reputationBountyOffer,
    reputationCity,
    reputationFunctionTextIds,
    reputationLevel,
    reputationOfferTitle,
    requestClaimedAts,
    start,
    stop,
  };
});
