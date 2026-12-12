import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { TravelerBirthdaySave } from "#src/models/save/TravelerBirthdaySave";

import { setTravelerBirthday } from "#src/services/profile/setTravelerBirthday";
import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { ref, shallowRef } from "vue";

// The namecard the profile shows, by its item id, and the Traveler's birthday, which the profile's dialog sets once and
// The save keeps once it is set. The session starts them with the save's and stops them as it unmounts, and the save
// Collects them as they change
export const useWorldProfileStore = defineStore("world/profile", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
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
  register(toSave);
  return { chooseTravelerBirthday, namecardItemId, setNamecardItemId, start, stop, travelerBirthday };
});
