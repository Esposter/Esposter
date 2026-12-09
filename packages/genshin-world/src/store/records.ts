import type { ScreenKind } from "#src/models/screen/ScreenKind";
import type { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";
import type { ScreenRecords } from "#src/models/screen/ScreenRecords";

import { holdRecord } from "#src/services/screen/holdRecord";
import { ScreenKindRecordKeysMap } from "#src/services/screen/ScreenKindRecordKeysMap";
import { ScreenRecordLoaderMap } from "#src/services/screen/ScreenRecordLoaderMap";
import { useWorldScreenStore } from "#src/store/screen";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { defineStore, storeToRefs } from "pinia";
import { shallowReactive, watch } from "vue";

// The records a screen reads, read the first time its screen opens and held after, so the world's first frame reads
// None of them. A record that fails to read is logged and its screen closed, since a screen left open without its
// Record has nothing to draw, and the next open reads it again. The session starts it with the game's data base and
// stops it as it unmounts, so a second session reads its own records
export const useWorldRecordsStore = defineStore("world/records", () => {
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const { screenKind } = storeToRefs(worldScreenStore);
  const records = shallowReactive<Partial<ScreenRecords>>({});
  const readingKeys = new Set<ScreenRecordKey>();
  let gameDataBaseUrl = "";
  let stopWatch: undefined | (() => void);
  const readRecord = (screen: ScreenKind, key: ScreenRecordKey) => {
    if (records[key] !== undefined || readingKeys.has(key)) return;
    readingKeys.add(key);
    getSynchronizedFunction(() =>
      getResultAsync((): Promise<ScreenRecords[ScreenRecordKey]> => ScreenRecordLoaderMap[key](gameDataBaseUrl)).match(
        (record) => {
          holdRecord(records, key, record);
        },
        (error) => {
          readingKeys.delete(key);
          console.error(error);
          if (screenKind.value === screen) closeScreen();
        },
      ),
    )();
  };
  const start = (nextGameDataBaseUrl: string) => {
    gameDataBaseUrl = nextGameDataBaseUrl;
    stopWatch = watch(screenKind, (kind) => {
      for (const key of ScreenKindRecordKeysMap[kind] ?? []) readRecord(kind, key);
    });
  };
  const stop = () => {
    stopWatch?.();
    stopWatch = undefined;
    readingKeys.clear();
    for (const key of Object.keys(records) as ScreenRecordKey[]) delete records[key];
  };

  return { records, start, stop };
});
