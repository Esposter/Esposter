import type { HeldTables } from "#src/models/shared/overlay/HeldTables";

import { createKeyedView } from "#src/services/shared/overlay/createKeyedView";
import { createSlotFor } from "#src/services/shared/overlay/createSlotFor";
import { createTable } from "#src/services/shared/overlay/createTable";
import { getHeldRowEntry } from "#src/services/shared/overlay/getHeldRowEntry";
import { derived, DerivedKind, DerivedPrediction, sqliteTable } from "@esposter/db-schema";
import { integer, text } from "drizzle-orm/sqlite-core";
import { describe, expect, test } from "vitest";

describe(getHeldRowEntry, () => {
  const counterTable = createTable(
    sqliteTable("counter", {
      count: derived(
        { inputs: [], kind: DerivedKind.Counter, prediction: DerivedPrediction.AnswerOnly },
        integer().notNull().default(0),
      ),
      id: text().primaryKey(),
    }),
  );
  const treeTable = createTable(
    sqliteTable("tree", {
      ancestorIds: derived(
        { inputs: ["parentId"], kind: DerivedKind.Inherited, prediction: DerivedPrediction.Predicted },
        text({ mode: "json" }).$type<string[]>().notNull().default([]),
      ),
      id: text().primaryKey(),
      parentId: text(),
    }),
  );

  const clockTable = createTable(
    sqliteTable("clock", {
      id: text().primaryKey(),
      lastAt: derived(
        { inputs: [], kind: DerivedKind.Counter, prediction: DerivedPrediction.AnswerOnly },
        integer({ mode: "timestamp_ms" }).notNull(),
      ),
    }),
  );

  test("a patch that copies a derived date at the same time is not refused", () => {
    expect.hasAssertions();

    const slotFor = createSlotFor(shallowRef<HeldTables>({}));
    const heldRow = {
      createdAt: new Date(0),
      deletedAt: null,
      id: "a",
      lastAt: new Date(1000),
      updatedAt: new Date(0),
      version: 0,
    };
    slotFor(clockTable).arrive(heldRow);
    const patch = { lastAt: new Date(1000) };
    const entry = getHeldRowEntry(clockTable, ["a"], (row) => ({ ...row, ...patch }));

    entry(createKeyedView(slotFor, { handles: new Set(), touches: [] }));

    expect(slotFor(clockTable).list()).toStrictEqual([heldRow]);
  });

  test("a patch naming a derived key is refused", () => {
    expect.hasAssertions();

    const slotFor = createSlotFor(shallowRef<HeldTables>({}));
    const heldRow = { count: 0, createdAt: new Date(0), deletedAt: null, id: "a", updatedAt: new Date(0), version: 0 };
    slotFor(counterTable).arrive(heldRow);
    const patch = { count: 1 };
    const entry = getHeldRowEntry(counterTable, ["a"], (row) => ({ ...row, ...patch }));

    expect(() => {
      entry(createKeyedView(slotFor, { handles: new Set(), touches: [] }));
    }).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Update, name: counter.count, a patch moves a derived value, which the server alone derives]`,
    );
    expect(slotFor(counterTable).list()).toStrictEqual([heldRow]);
  });

  test("a patch copying an equal derived array by value is not refused", () => {
    expect.hasAssertions();

    const slotFor = createSlotFor(shallowRef<HeldTables>({}));
    const heldRow = {
      ancestorIds: ["b"],
      createdAt: new Date(0),
      deletedAt: null,
      id: "a",
      parentId: "b",
      updatedAt: new Date(0),
      version: 0,
    };
    slotFor(treeTable).arrive(heldRow);
    const entry = getHeldRowEntry(treeTable, ["a"], (row) => ({ ...row, ancestorIds: ["b"] }));

    entry(createKeyedView(slotFor, { handles: new Set(), touches: [] }));

    expect(slotFor(treeTable).list()).toStrictEqual([heldRow]);
  });

  test("a change that leaves a derived key out keeps the held value", () => {
    expect.hasAssertions();

    const slotFor = createSlotFor(shallowRef<HeldTables>({}));
    const heldRow = { count: 1, createdAt: new Date(0), deletedAt: null, id: "a", updatedAt: new Date(0), version: 0 };
    slotFor(counterTable).arrive(heldRow);
    const entry = getHeldRowEntry(counterTable, ["a"], ({ createdAt, deletedAt, id, updatedAt }) => ({
      createdAt,
      deletedAt,
      id,
      updatedAt,
    }));

    entry(createKeyedView(slotFor, { handles: new Set(), touches: [] }));

    expect(slotFor(counterTable).list()).toStrictEqual([heldRow]);
  });
});
