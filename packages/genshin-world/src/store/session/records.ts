import type { ScreenRecords } from "#src/models/screen/ScreenRecords";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";
import { holdRecord } from "#src/services/screen/holdRecord";
import { ScreenKindRecordKeysMap } from "#src/services/screen/ScreenKindRecordKeysMap";
import { ScreenRecordLoaderMap } from "#src/services/screen/ScreenRecordLoaderMap";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowReactive, watch } from "vue";

// The records a screen reads, read the first time its screen opens and held after, so the world's first frame reads
// None of them. A failed read closes the current screen only if it needs the record to open. The next visit retries
// The missing record. Each session starts with its own records.
export const useWorldRecordsStore = defineStore("world/records", () => {
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const worldSessionStore = useWorldSessionStore();
  const { runInSession } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  const records = shallowReactive<Partial<ScreenRecords>>({});
  // The bag already holds its entries. Its records add actions to those entries as they arrive.
  const requiredKeys = computed(() =>
    worldScreenStore.screenKind === ScreenKind.Inventory
      ? undefined
      : ScreenKindRecordKeysMap[worldScreenStore.screenKind],
  );
  const isWaitingForRecords = computed(() => requiredKeys.value?.some((key) => records[key] === undefined) ?? false);
  const readingKeys = new Set<ScreenRecordKey>();
  let stopWatch: (() => void) | undefined;
  const readRecord = (key: ScreenRecordKey) => {
    if (records[key] !== undefined || readingKeys.has(key)) return;
    readingKeys.add(key);
    getSynchronizedFunction(() =>
      runInSession(
        (): Promise<ScreenRecords[ScreenRecordKey]> => ScreenRecordLoaderMap[key](worldTablesStore.gameDataBaseUrl),
        (record) => {
          holdRecord(records, key, record);
        },
        () => {
          readingKeys.delete(key);
          if (requiredKeys.value?.includes(key)) closeScreen();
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
    readingKeys.clear();
    for (const key of Object.values(ScreenRecordKey)) delete records[key];
  };

  return { isWaitingForRecords, records, start, stop };
});
