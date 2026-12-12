import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { computeProfileNamecardItemIds } from "#src/services/profile/computeProfileNamecardItemIds";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { storeToRefs } from "pinia";
import { computed } from "vue";

// The namecards the profile holds, read from the Friendship and the achievements each time, each named in the reader's
// Language
export const useWorldProfileNamecards = () => {
  const worldAchievementsStore = useWorldAchievementsStore();
  const { achievementData, achievementProgressMap } = storeToRefs(worldAchievementsStore);
  const worldFriendshipStore = useWorldFriendshipStore();
  const { friendshipLevels, friendshipNamecards } = storeToRefs(worldFriendshipStore);
  const worldPartyStore = useWorldPartyStore();
  const { characters } = storeToRefs(worldPartyStore);
  const worldSessionStore = useWorldSessionStore();
  const profileNamecards = computed(() =>
    computeProfileNamecardItemIds({
      achievements: achievementData.value?.achievements ?? [],
      categories: achievementData.value?.categories ?? [],
      characters: characters.value,
      friendshipLevels: friendshipLevels.value ?? [],
      friendshipNamecards: friendshipNamecards.value,
      progressMap: achievementProgressMap.value,
    })
      .filter((itemId) => worldSessionStore.materialDataMap.has(itemId))
      .map((itemId) => ({
        itemId,
        name: getItemDefinition(itemId, worldSessionStore.nameText, worldSessionStore.materialDataMap).name,
      })),
  );
  return { profileNamecards };
};
