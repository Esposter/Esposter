import type { ScreenKind } from "#src/models/screen/ScreenKind";
import type { ScreenRecords } from "#src/models/screen/ScreenRecords";

import { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";
import { holdRecord } from "#src/services/screen/holdRecord";
import { ScreenKindRecordKeysMap } from "#src/services/screen/ScreenKindRecordKeysMap";
import { ScreenRecordLoaderMap } from "#src/services/screen/ScreenRecordLoaderMap";
import { useWorldScreenStore } from "#src/store/session/screen";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { shallowReactive, watch } from "vue";

// The records a screen reads, read the first time its screen opens and held after, so the world's first frame reads
// None of them. A record that fails to read is logged and its screen closed, since a screen left open without its
// Record has nothing to draw, and the next open reads it again. The session starts it with the game's data base and
// Stops it as it unmounts, so a second session reads its own records
export const useWorldRecordsStore = defineStore("world/records", () => {
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const records = shallowReactive<Partial<ScreenRecords>>({});
  const readingKeys = new Set<ScreenRecordKey>();
  // Counts the sessions, so a read still in flight when its session stops settles into nothing rather than into the
  // Next session's records
  let generation = 0;
  let gameDataBaseUrl = "";
  let stopWatch: (() => void) | undefined;
  const readRecord = (screen: ScreenKind, key: ScreenRecordKey) => {
    if (records[key] !== undefined || readingKeys.has(key)) return;
    readingKeys.add(key);
    const readGeneration = generation;
    getSynchronizedFunction(() =>
      getResultAsync((): Promise<ScreenRecords[ScreenRecordKey]> => ScreenRecordLoaderMap[key](gameDataBaseUrl)).match(
        (record) => {
          if (readGeneration === generation) holdRecord(records, key, record);
        },
        (error) => {
          console.error(error);
          if (readGeneration !== generation) return;
          readingKeys.delete(key);
          if (worldScreenStore.screenKind === screen) closeScreen();
        },
      ),
    )();
  };
  const start = (nextGameDataBaseUrl: string) => {
    gameDataBaseUrl = nextGameDataBaseUrl;
    stopWatch = watch(
      () => worldScreenStore.screenKind,
      (kind) => {
        for (const key of ScreenKindRecordKeysMap[kind] ?? []) readRecord(kind, key);
      },
    );
  };
  const stop = () => {
    stopWatch?.();
    stopWatch = undefined;
    generation++;
    readingKeys.clear();
    for (const key of Object.values(ScreenRecordKey)) delete records[key];
  };

  return { records, start, stop };
});
