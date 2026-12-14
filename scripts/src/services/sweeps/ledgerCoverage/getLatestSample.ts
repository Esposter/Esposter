import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { compareText } from "@esposter/shared";

// The ledger's latest sample by the date it was taken, not the order the log lists it in, since a merged branch
// Can land an older-dated sample after a newer one. Ties keep the log's order, so the last one logged that day wins
export const getLatestSample = (events: readonly LedgerEvent[], ledger: string): LedgerEvent | undefined =>
  events
    .filter((event) => event.ledger === ledger && event.type === LedgerEventType.Sampled)
    .toSorted((firstEvent, secondEvent) => compareText(firstEvent.date, secondEvent.date))
    .at(-1);
