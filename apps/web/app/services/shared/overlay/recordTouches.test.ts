import type { HeldTables } from "#src/models/shared/overlay/HeldTables";
import type { KeyedView } from "#src/models/shared/overlay/KeyedView";

import { createRowTable } from "#src/services/shared/overlay/createRowTable.test";
import { createSlotFor } from "#src/services/shared/overlay/createSlotFor";
import { createTable } from "#src/services/shared/overlay/createTable";
import { recordTouches } from "#src/services/shared/overlay/recordTouches";
import { describe, expect, test } from "vitest";

describe(recordTouches, () => {
  const rowTable = createRowTable();
  const table = createTable(rowTable);
  const name = "";
  const baseRow = { deletedAt: null, name, version: 0 };
  const writtenRow = { ...baseRow, id: "b" };

  test("records the keys of the rows an entry reads and writes", () => {
    expect.hasAssertions();

    const slotFor = createSlotFor(shallowRef<HeldTables>({}));

    expect(
      recordTouches(slotFor, (view) => {
        view.get(table, ["a"]);
        view.set(table, ["b"], writtenRow);
      }),
    ).toStrictEqual([
      { key: ["a"], table: "row" },
      { key: ["b"], table: "row" },
    ]);
  });

  test("discards the writes an entry makes, leaving held state as it was", () => {
    expect.hasAssertions();

    const slotFor = createSlotFor(shallowRef<HeldTables>({}));

    expect(
      recordTouches(slotFor, (view) => {
        view.set(table, ["b"], writtenRow);
      }),
    ).toStrictEqual([{ key: ["b"], table: "row" }]);
    expect(slotFor(table).list()).toStrictEqual([]);
  });

  test("touches the same keys on two states that differ in other rows", () => {
    expect.hasAssertions();

    const entry = (view: KeyedView) => {
      view.get(table, ["a"]);
      view.set(table, ["b"], writtenRow);
    };
    const emptySlotFor = createSlotFor(shallowRef<HeldTables>({}));
    const populatedSlotFor = createSlotFor(shallowRef<HeldTables>({}));
    populatedSlotFor(table).arrive({ ...baseRow, id: "a" });
    populatedSlotFor(table).arrive({ ...baseRow, id: "c" });

    expect(recordTouches(populatedSlotFor, entry)).toStrictEqual(recordTouches(emptySlotFor, entry));
  });
});
