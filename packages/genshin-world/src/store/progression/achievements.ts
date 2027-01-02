import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { AchievementProgress } from "#src/models/achievement/AchievementProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import { Currency } from "#src/models/inventory/Currency";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { AchievementTextLoaderMap } from "#src/services/achievement/AchievementTextLoaderMap";
import { advanceAchievements } from "#src/services/achievement/advanceAchievements";
import { readAchievements } from "#src/services/achievement/readAchievements";
import { toAchievementProgressSave } from "#src/services/save/toAchievementProgressSave";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { createEvictingPromiseCache } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// Gameplay and the screen share the definitions. Only the screen needs the words in the player's language.
export const useWorldAchievementsStore = defineStore("world/achievements", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldRecordsStore = useWorldRecordsStore();
  const { registerScreenRead } = worldRecordsStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { createRetryingRead, events, getWorldNow, setWallet } = worldSessionStore;
  const achievementProgressMap = shallowRef<ReadonlyMap<number, AchievementProgress>>(new Map());
  const definitions = shallowRef<Awaited<ReturnType<typeof readAchievements>>>();
  const textMap = shallowRef<Readonly<Record<string, string>>>({});
  const achievementData = computed(() => definitions.value && { ...definitions.value, textMap: textMap.value });
  const start = (savedAchievementProgressMap: ReadonlyMap<number, AchievementProgress>) => {
    achievementProgressMap.value = savedAchievementProgressMap;
    const readTables = createEvictingPromiseCache((url: string) => url, readAchievements);
    const read = () => readTables(worldTablesStore.gameDataBaseUrl);
    const pending: AchievementEvent[] = [];
    const apply = (tables: Awaited<ReturnType<typeof readAchievements>>) => {
      definitions.value = tables;
      if (pending.length === 0) return;
      const now = getWorldNow();
      let primogems = 0;
      let nextProgressMap = achievementProgressMap.value;
      for (const event of pending) {
        const advance = advanceAchievements(tables.achievements, nextProgressMap, event, now);
        primogems += advance.primogems;
        nextProgressMap = advance.progressMap;
      }
      pending.length = 0;
      achievementProgressMap.value = nextProgressMap;
      if (primogems > 0)
        setWallet({
          ...worldSessionStore.wallet,
          [Currency.Primogem]: worldSessionStore.wallet[Currency.Primogem] + primogems,
        });
    };
    // Apply after the action that emitted the event has finished writing its wallet. Retry the missing
    // Definitions only. A concurrent screen visit can settle the same events, each counted once.
    const { load, stop: stopRetry } = createRetryingRead(read, apply);
    events.on("achievementEvents", (batch) => {
      if (batch.length === 0) return;
      pending.push(...batch);
      load();
    });
    registerScreenRead(ScreenKind.Achievements, read, (tables) => {
      stopRetry();
      apply(tables);
    });
    registerScreenRead(
      ScreenKind.Achievements,
      () => AchievementTextLoaderMap[worldTablesStore.language](worldTablesStore.gameDataBaseUrl),
      (text) => {
        textMap.value = text;
      },
    );
  };
  const stop = () => {
    definitions.value = undefined;
    textMap.value = {};
    achievementProgressMap.value = new Map();
  };
  // The progress each achievement holds, as the save holds it
  const toSave = (): Pick<GenshinSave, "achievements"> => ({
    achievements: toAchievementProgressSave(achievementProgressMap.value),
  });

  register(toSave, achievementProgressMap);
  return { achievementData, achievementProgressMap, start, stop };
});
