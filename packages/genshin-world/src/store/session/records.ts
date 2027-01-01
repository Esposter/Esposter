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

// A visit starts missing reads and joins any the feature already started. Only a screen waiting for a failed read
// Closes on failure. Its next visit retries the read.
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
  // A feature owns its localized data and any progress it updates. Keep its read until it succeeds, so a visit
  // Can join a background read or retry one that failed.
  const screenReads = shallowReactive(new Map<ScreenKind, Set<() => void>>());
  const isWaitingForRecords = computed(
    () =>
      screenReads.has(worldScreenStore.screenKind) ||
      (requiredKeys.value?.some((key) => records[key] === undefined) ?? false),
  );
  const registerScreenRead = <TResult>(
    kind: ScreenKind,
    read: () => Promise<TResult>,
    apply: (result: TResult) => void,
  ) => {
    // The journal can receive its definitions and its text independently. A successful read drops out of the
    // Set immediately, leaving only the missing data to retry.
    const reads = screenReads.get(kind) ?? new Set<() => void>();
    let pending = false;
    const load = () => {
      if (pending || screenReads.get(kind) !== reads) return;
      pending = true;
      getSynchronizedFunction(() =>
        runInSession(
          read,
          (result) => {
            apply(result);
            reads.delete(load);
            if (reads.size === 0) screenReads.delete(kind);
          },
          () => {
            pending = false;
            if (worldScreenStore.screenKind === kind) closeScreen();
          },
        ),
      )();
    };
    reads.add(load);
    screenReads.set(kind, reads);
    return load;
  };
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
        for (const load of screenReads.get(kind) ?? []) load();
        for (const key of ScreenKindRecordKeysMap[kind] ?? []) readRecord(key);
      },
    );
  };
  const stop = () => {
    stopWatch?.();
    stopWatch = undefined;
    readingKeys.clear();
    screenReads.clear();
    for (const key of Object.values(ScreenRecordKey)) delete records[key];
  };

  return { isWaitingForRecords, records, registerScreenRead, start, stop };
});
