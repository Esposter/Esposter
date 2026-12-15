import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";
import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { expandLedgerEvents } from "#src/services/sweeps/ledgerCoverage/expandLedgerEvents";
import { describe, expect, test } from "vitest";

const getEvent = (fields: Partial<LedgerEvent>): LedgerEvent => ({
  date: new Date(0).toISOString().slice(0, "YYYY-MM-DD".length),
  ledger: "q",
  model: "",
  namesPaths: true,
  type: LedgerEventType.Ledger,
  ...fields,
});
const getUnits = (events: LedgerEvent[]) => events.map(({ unit }) => unit);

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
    expect(getUnits(expandLedgerEvents([getEvent({ unit: "a, a/x.ts" })], expansion))).toStrictEqual(["a/x.ts"]);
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
        ),
      ),
    ).toStrictEqual([undefined, "gone", "a"]);
  });

  test("a trailer naming a unit from before the paths covers nothing and is dropped", () => {
    expect.hasAssertions();
    expect(expandLedgerEvents([getEvent({ namesPaths: false, unit: "a/x.ts" })], expansion)).toStrictEqual([]);
  });
});
