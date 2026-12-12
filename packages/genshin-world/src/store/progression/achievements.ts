import type { Achievement } from "#src/models/achievement/Achievement";
import type { AchievementCategory } from "#src/models/achievement/AchievementCategory";
import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { AchievementProgress } from "#src/models/achievement/AchievementProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import { Currency } from "#src/models/inventory/Currency";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { AchievementTextLoaderMap } from "#src/services/achievement/AchievementTextLoaderMap";
import { advanceAchievements } from "#src/services/achievement/advanceAchievements";
import { readAchievements } from "#src/services/achievement/readAchievements";
import { toAchievementProgressSave } from "#src/services/save/toAchievementProgressSave";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { shallowRef, watch } from "vue";

// The achievements, their categories and their words in the reader's language, read the first time the Achievements
// Screen opens rather than with the world. A finished step or quest moves the achievements whatever screen is open, and
// The Primogems of those finished are paid into the wallet. The session starts it with the progress the save holds and
// Stops it as it unmounts
export const useWorldAchievementsStore = defineStore("world/achievements", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldScreenStore = useWorldScreenStore();
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, getGeneration, getWorldNow, setWallet } = worldSessionStore;
  const achievementProgressMap = shallowRef<ReadonlyMap<number, AchievementProgress>>(new Map());
  const achievementData = shallowRef<{
    achievements: Achievement[];
    categories: AchievementCategory[];
    textMap: Readonly<Record<string, string>>;
  }>();
  watch(
    () => worldScreenStore.screenKind,
    (newScreenKind) => {
      if (
        (newScreenKind !== ScreenKind.Achievements && newScreenKind !== ScreenKind.PaimonMenu) ||
        achievementData.value
      )
        return;
      getSynchronizedFunction(() =>
        getResultAsync(async () => {
          const [{ achievements, categories }, textMap] = await Promise.all([
            readAchievements(worldTablesStore.gameDataBaseUrl),
            AchievementTextLoaderMap[worldTablesStore.language](worldTablesStore.gameDataBaseUrl),
          ]);
          return { achievements, categories, textMap };
        }).match(
          (newAchievementData) => {
            achievementData.value = newAchievementData;
          },
          (error) => {
            console.error(error);
          },
        ),
      )();
    },
  );
  const advanceAchievementsWith = (achievementEvents: AchievementEvent[]) => {
    if (achievementEvents.length === 0) return;
    const startedGeneration = getGeneration();
    getSynchronizedFunction(() =>
      getResultAsync(() => readAchievements(worldTablesStore.gameDataBaseUrl)).match(
        ({ achievements }) => {
          // Events whose read arrives after their session has stopped advance nothing, as the store outlives
          // The session
          if (startedGeneration !== getGeneration()) return;
          const now = getWorldNow();
          let primogems = 0;
          let nextProgressMap = achievementProgressMap.value;
          for (const achievementEvent of achievementEvents) {
            const advance = advanceAchievements(achievements, nextProgressMap, achievementEvent, now);
            primogems += advance.primogems;
            nextProgressMap = advance.progressMap;
          }
          achievementProgressMap.value = nextProgressMap;
          setWallet({
            ...worldSessionStore.wallet,
            [Currency.Primogem]: worldSessionStore.wallet[Currency.Primogem] + primogems,
          });
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
  };
  const start = (savedAchievementProgressMap: ReadonlyMap<number, AchievementProgress>) => {
    achievementProgressMap.value = savedAchievementProgressMap;
    events.on("achievementEvents", advanceAchievementsWith);
  };
  const stop = () => {
    achievementData.value = undefined;
    achievementProgressMap.value = new Map();
  };
  // The progress each achievement holds, as the save holds it
  const toSave = (): Pick<GenshinSave, "achievements"> => ({
    achievements: toAchievementProgressSave(achievementProgressMap.value),
  });

  register(toSave);
  return { achievementData, achievementProgressMap, start, stop };
});
