import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { DAY_AFTER_EPOCH_DATE } from "#src/services/sweeps/ledgerCoverage/constants.test";
import { getLatestSample } from "#src/services/sweeps/ledgerCoverage/getLatestSample";
import { describe, expect, test } from "vitest";

describe(getLatestSample, () => {
  const ledger = "a";
  const getSample = (date: string, defects: number, eventLedger = ledger): LedgerEvent => ({
    date,
    defects,
    ledger: eventLedger,
    model: "",
    type: LedgerEventType.Sampled,
  });

  test("the sample dated latest wins even when the log lists it first", () => {
    expect.hasAssertions();

    const newer = getSample(DAY_AFTER_EPOCH_DATE, 0);
    const older = getSample(EPOCH_DATE, 1);

    expect(getLatestSample([newer, older], ledger)).toStrictEqual(newer);
  });

  test("another ledger's samples are ignored", () => {
    expect.hasAssertions();

    const other = getSample(DAY_AFTER_EPOCH_DATE, 0, "b");
    const own = getSample(EPOCH_DATE, 1);

    expect(getLatestSample([other, own], ledger)).toStrictEqual(own);
  });

  test("a ledger never sampled has no sample", () => {
    expect.hasAssertions();
    expect(getLatestSample([], ledger)).toBeUndefined();
  });
});
