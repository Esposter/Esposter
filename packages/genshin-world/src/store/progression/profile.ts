import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { TravelerBirthdaySave } from "#src/models/save/TravelerBirthdaySave";

import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { computeProfileNamecardItemIds } from "#src/services/profile/computeProfileNamecardItemIds";
import { setTravelerBirthday } from "#src/services/profile/setTravelerBirthday";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";

// The namecard the profile shows, by its item id, and the Traveler's birthday, which the profile's dialog sets once and
// The save keeps once it is set. The session starts them with the save's and stops them as it unmounts, and the save
// Collects them as they change
export const useWorldProfileStore = defineStore("world/profile", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldAchievementsStore = useWorldAchievementsStore();
  const worldFriendshipStore = useWorldFriendshipStore();
  const worldPartyStore = useWorldPartyStore();
  const worldTablesStore = useWorldTablesStore();
  const namecardItemId = ref(0);
  const travelerBirthday = shallowRef<TravelerBirthdaySave>();
  const start = (savedState: Pick<GenshinSaveState, "namecardItemId" | "travelerBirthday">) => {
    namecardItemId.value = savedState.namecardItemId;
    travelerBirthday.value = savedState.travelerBirthday;
  };
  const stop = () => {
    namecardItemId.value = 0;
    travelerBirthday.value = undefined;
  };
  const setNamecardItemId = (nextItemId: number) => {
    namecardItemId.value = nextItemId;
  };
  // The birthday the profile's dialog confirms is set once: a held one is kept, and a date its month does not hold is
  // Refused
  const chooseTravelerBirthday = (chosen: TravelerBirthdaySave) => {
    travelerBirthday.value = setTravelerBirthday(travelerBirthday.value, chosen);
  };
  const toSave = (): Pick<GenshinSave, "namecardItemId" | "travelerBirthday"> => ({
    namecardItemId: namecardItemId.value,
    ...(travelerBirthday.value && { travelerBirthday: travelerBirthday.value }),
  });
  register(toSave, travelerBirthday);
  // The namecards the profile holds, read from the Friendship and the achievements each time, each named in the
  // Reader's language
  const profileNamecards = computed(() =>
    computeProfileNamecardItemIds({
      achievements: worldAchievementsStore.achievementData?.achievements ?? [],
      categories: worldAchievementsStore.achievementData?.categories ?? [],
      characters: worldPartyStore.characters,
      friendshipLevels: worldFriendshipStore.friendshipLevels ?? [],
      friendshipNamecards: worldFriendshipStore.friendshipNamecards,
      progressMap: worldAchievementsStore.achievementProgressMap,
    })
      .filter((itemId) => worldTablesStore.materialDataMap.has(itemId))
      .map((itemId) => ({
        itemId,
        name: getItemDefinition(itemId, worldTablesStore.nameText, worldTablesStore.materialDataMap).name,
      })),
  );
  return { chooseTravelerBirthday, namecardItemId, profileNamecards, setNamecardItemId, start, stop, travelerBirthday };
});
