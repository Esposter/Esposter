import type { CraftingProgress } from "#src/models/crafting/CraftingProgress";
import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { HomeProgress } from "#src/models/home/HomeProgress";
import type { InventoryDestruction } from "#src/models/inventory/InventoryDestruction";
import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { TravelerBirthdaySave } from "#src/models/save/TravelerBirthdaySave";

import { createForgeProgress } from "#src/services/forging/createForgeProgress";
import { setTravelerBirthday } from "#src/services/profile/setTravelerBirthday";
import { withoutMapEntry } from "#src/services/shared/withoutMapEntry";
import { useWorldAchievementsStore } from "#src/store/achievements";
import { useWorldArchiveStore } from "#src/store/archive";
import { useWorldChestsStore } from "#src/store/chests";
import { useWorldCookingStore } from "#src/store/cooking";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldStatuesStore } from "#src/store/statues";
import { useWorldWishStore } from "#src/store/wish";
import { storeToRefs } from "pinia";
import { ref, shallowRef, watch } from "vue";

// The bench's crafting the player holds, beside the bag and the wallet the session store holds, and the wish counters the
// Wish store holds, and the progress and defeats the achievements', the cooking's, the Archive's, the chests' and statues'
// Stores hold.
// A change to any of them is a grant the host saves: the changes made in one tick are one grant, so a pickup is
// One save, a Wish is one save with its spend and its pity, and an achievement's progress is saved with the Primogems
// It paid
export const useWorldSave = ({
  emitGrant,
  savedState,
}: {
  emitGrant: () => void;
  savedState: Pick<
    GenshinSaveState,
    | "bossDefeatMap"
    | "clearedCamps"
    | "clearedDomainIds"
    | "craftedCountMap"
    | "craftingProgress"
    | "enemyRespawnMap"
    | "forgeLearnedRecipeIds"
    | "homeProgress"
    | "namecardItemId"
    | "offeringProgressMap"
    | "queuedTipIds"
    | "shownTipIds"
    | "travelerBirthday"
  >;
}) => {
  const worldAchievementsStore = useWorldAchievementsStore();
  const worldArchiveStore = useWorldArchiveStore();
  const worldChestsStore = useWorldChestsStore();
  const worldCookingStore = useWorldCookingStore();
  const worldSessionStore = useWorldSessionStore();
  const worldStatuesStore = useWorldStatuesStore();
  const worldWishStore = useWorldWishStore();
  const { wishPityMap } = storeToRefs(worldWishStore);
  const namecardItemId = ref(savedState.namecardItemId);
  // The Traveler's birthday, set once from the profile and kept with the save once it is set
  const travelerBirthday = shallowRef<TravelerBirthdaySave | undefined>(savedState.travelerBirthday);
  // The tips the world has shown, each once by its id, kept with the save, and the tips it has triggered and not yet
  // Shown
  const shownTipIds = shallowRef<ReadonlySet<number>>(savedState.shownTipIds);
  const queuedTipIds = shallowRef<readonly number[]>(savedState.queuedTipIds);
  // The camps cleared, each once: a camp whose last enemy falls is kept, and one cleared again is not added twice
  const clearedCamps = shallowRef<readonly ClearedCamp[]>(savedState.clearedCamps);
  const clearedDomainIds = shallowRef<ReadonlySet<string>>(savedState.clearedDomainIds);
  const craftedCountMap = shallowRef<ReadonlyMap<number, number>>(savedState.craftedCountMap);
  const craftingProgress = shallowRef<CraftingProgress>(savedState.craftingProgress);
  // The forge's progress for the session: the recipes learned from diagrams are the save's, and the queues and forge
  // Points start empty on each load, as the save does not hold them
  const forgeProgress = shallowRef<ForgeProgress>({
    ...createForgeProgress(worldSessionStore.getWorldNow()),
    learnedRecipeIds: savedState.forgeLearnedRecipeIds,
  });
  const homeProgress = shallowRef<HomeProgress>(savedState.homeProgress);
  const bossDefeatMap = shallowRef<ReadonlyMap<string, string>>(savedState.bossDefeatMap);
  const enemyRespawnMap = shallowRef<ReadonlyMap<string, string>>(savedState.enemyRespawnMap);
  // Each offering's progress by its kind, which an offering the player has not offered to holds none of
  const offeringProgressMap = shallowRef<ReadonlyMap<string, OfferingProgressSave>>(savedState.offeringProgressMap);
  watch(
    [
      () => worldSessionStore.inventory,
      () => worldSessionStore.wallet,
      wishPityMap,
      () => worldAchievementsStore.achievementProgressMap,
      () => worldArchiveStore.archiveKillsMap,
      () => worldArchiveStore.archiveProgressMap,
      bossDefeatMap,
      clearedCamps,
      clearedDomainIds,
      () => worldCookingStore.cookingProgress,
      craftedCountMap,
      craftingProgress,
      enemyRespawnMap,
      () => forgeProgress.value.learnedRecipeIds,
      () => worldStatuesStore.foundOculusIds,
      offeringProgressMap,
      homeProgress,
      () => worldChestsStore.openedChestIds,
      () => worldCookingStore.processingJobs,
      () => worldStatuesStore.regionStatueProgressMap,
      travelerBirthday,
    ],
    () => {
      emitGrant();
    },
    { flush: "pre" },
  );
  // A destroy's bag and wallet are applied together, since what it returns may be currency
  const applyDestruction = ({ inventory: nextInventory, wallet: nextWallet }: InventoryDestruction) => {
    worldSessionStore.setInventory(nextInventory);
    worldSessionStore.setWallet(nextWallet);
  };
  worldSessionStore.events.on("clearCamp", (camp) => {
    if (clearedCamps.value.some(({ id }) => id === camp.id)) return;
    clearedCamps.value = [...clearedCamps.value, camp];
  });
  // A defeated enemy's moment of coming back is the save's, so a defeat in a camp with no boss adds it
  const setEnemyRespawnAt = (spawnKey: string, respawnAt: string) => {
    enemyRespawnMap.value = new Map([...enemyRespawnMap.value, [spawnKey, respawnAt]]);
  };
  // A defeated boss's moment of defeat is the save's too, since its return waits on a claim or a teleport the save
  // Keeps
  const setBossDefeatAt = (spawnKey: string, defeatedAt: string) => {
    bossDefeatMap.value = new Map([...bossDefeatMap.value, [spawnKey, defeatedAt]]);
  };
  // A boss that comes back has no defeat left in the save, its blossom having been claimed or left behind by a teleport
  const forgetBossDefeat = (spawnKey: string) => {
    bossDefeatMap.value = withoutMapEntry(bossDefeatMap.value, spawnKey);
  };
  const setNamecardItemId = (nextItemId: number) => {
    namecardItemId.value = nextItemId;
  };
  // The birthday the profile's dialog confirms is set once: a held one is kept, and a date its month does not hold is
  // Refused
  const chooseTravelerBirthday = (chosen: TravelerBirthdaySave) => {
    travelerBirthday.value = setTravelerBirthday(travelerBirthday.value, chosen);
  };
  return {
    applyDestruction,
    bossDefeatMap,
    chooseTravelerBirthday,
    clearedCamps,
    clearedDomainIds,
    craftedCountMap,
    craftingProgress,
    enemyRespawnMap,
    forgeProgress,
    forgetBossDefeat,
    homeProgress,
    namecardItemId,
    offeringProgressMap,
    queuedTipIds,
    setBossDefeatAt,
    setEnemyRespawnAt,
    setNamecardItemId,
    shownTipIds,
    travelerBirthday,
  };
};
