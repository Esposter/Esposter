import type { ScreenRecords } from "#src/models/screen/ScreenRecords";

import { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";
import { holdRecord } from "#src/services/screen/holdRecord";
import { ScreenKindRecordKeysMap } from "#src/services/screen/ScreenKindRecordKeysMap";
import { ScreenRecordLoaderMap } from "#src/services/screen/ScreenRecordLoaderMap";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { shallowReactive, watch } from "vue";

// The records a screen reads, read the first time its screen opens and held after, so the world's first frame reads
// None of them. A record that fails to read is logged and every screen that lists it closed, since a screen left open
// Without its record has nothing to draw, and the next open reads it again. The session starts it with the game's
// Data base and stops it as it unmounts, so a second session reads its own records
export const useWorldRecordsStore = defineStore("world/records", () => {
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const worldTablesStore = useWorldTablesStore();
  const records = shallowReactive<Partial<ScreenRecords>>({});
  const readingKeys = new Set<ScreenRecordKey>();
  // Counts the sessions, so a read still in flight when its session stops settles into nothing rather than into the
  // Next session's records
  let generation = 0;
  let stopWatch: (() => void) | undefined;
  const readRecord = (key: ScreenRecordKey) => {
    if (records[key] !== undefined || readingKeys.has(key)) return;
    readingKeys.add(key);
    const readGeneration = generation;
    getSynchronizedFunction(() =>
      getResultAsync((): Promise<ScreenRecords[ScreenRecordKey]> =>
        ScreenRecordLoaderMap[key](worldTablesStore.gameDataBaseUrl),
      ).match(
        (record) => {
          if (readGeneration === generation) holdRecord(records, key, record);
        },
        (error) => {
          console.error(error);
          if (readGeneration !== generation) return;
          readingKeys.delete(key);
          if (ScreenKindRecordKeysMap[worldScreenStore.screenKind]?.includes(key)) closeScreen();
        },
      ),
    )();
  };
  const start = () => {
    stopWatch = watch(
      () => worldScreenStore.screenKind,
      (kind) => {
        for (const key of ScreenKindRecordKeysMap[kind] ?? []) readRecord(key);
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
