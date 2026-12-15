import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";
import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { expandLedgerEvents } from "#src/services/sweeps/ledgerCoverage/expandLedgerEvents";
import { describe, expect, test } from "vitest";

const getEvent = (fields: Partial<LedgerEvent>): LedgerEvent => ({
  date: EPOCH_DATE,
  ledger: "q",
  model: "",
  namesPaths: true,
  type: LedgerEventType.Ledger,
  ...fields,
});
const getUnits = (events: LedgerEvent[]) => events.map(({ unit }) => unit);
const readSweptFiles = () => new Set(["a/x.ts"]);

describe(expandLedgerEvents, () => {
  const expansion: LedgerEventExpansion = {
    pathFilesMap: new Map([
      ["a", ["a/x.ts", "a/y.ts"]],
      ["a/x.ts", ["a/x.ts"]],
      ["a/y.ts", ["a/y.ts"]],
    ]),
    questionFiles: { q: ["a/x.ts"] },
  };

  test("a trailer naming a folder and a file dates each file of the question under them once", () => {
    expect.hasAssertions();
    expect(getUnits(expandLedgerEvents([getEvent({ unit: "a, a/x.ts" })], expansion, readSweptFiles))).toStrictEqual([
      "a/x.ts",
    ]);
  });

  test("a folder sweep dates the files present when it ran and a folder reopen reaches the current files", () => {
    expect.hasAssertions();

    const scope = { ...expansion, questionFiles: { q: ["a/x.ts", "a/y.ts"] } };
    const events = [getEvent({ unit: "a" }), getEvent({ type: LedgerEventType.Reopens, unit: "a" })];

    expect(expandLedgerEvents(events, scope, readSweptFiles).map(({ type, unit }) => ({ type, unit }))).toStrictEqual([
      { type: LedgerEventType.Ledger, unit: "a/x.ts" },
      { type: LedgerEventType.Reopens, unit: "a/x.ts" },
      { type: LedgerEventType.Reopens, unit: "a/y.ts" },
    ]);
  });

  test("an exact file can carry a verdict to a renamed path absent from the historical tree", () => {
    expect.hasAssertions();

    const scope = { ...expansion, questionFiles: { q: ["a/x.ts", "a/y.ts"] } };

    expect(getUnits(expandLedgerEvents([getEvent({ unit: "a, a/y.ts" })], scope, readSweptFiles))).toStrictEqual([
      "a/x.ts",
      "a/y.ts",
    ]);
  });

  test("a reopen naming no unit, a trailer covering no file of the question and another ledger's trailer stay as they were", () => {
    expect.hasAssertions();
    expect(
      getUnits(
        expandLedgerEvents(
          [
            getEvent({ type: LedgerEventType.Reopens }),
            getEvent({ unit: "gone" }),
            getEvent({ ledger: "other", unit: "a" }),
          ],
          expansion,
          readSweptFiles,
        ),
      ),
    ).toStrictEqual([undefined, "gone", "a"]);
  });

  test("a trailer naming a unit from before the paths covers nothing and is dropped", () => {
    expect.hasAssertions();
    expect(
      expandLedgerEvents([getEvent({ namesPaths: false, unit: "a/x.ts" })], expansion, readSweptFiles),
    ).toStrictEqual([]);
  });
});
