import type { Entry } from "#src/models/shared/overlay/Entry";
import type { KeyedView } from "#src/models/shared/overlay/KeyedView";
import type { PendingEntry } from "#src/models/shared/overlay/PendingEntry";
import type { RecordedWrite } from "#src/models/shared/overlay/RecordedWrite";
import type { SlotFor } from "#src/models/shared/overlay/SlotFor";

import { withDraft } from "#src/services/shared/overlay/withDraft";
import { getResult } from "@esposter/shared";

// The rows an entry sets if it is issued now, each with the row the view holds before its set. The view is the one
// The pending entries leave, so a second write sees the first's effect
export const recordWrites = (slotFor: SlotFor, pendingEntries: PendingEntry[], entry: Entry): RecordedWrite[] => {
  const writes: RecordedWrite[] = [];
  return getResult(() =>
    withDraft(slotFor, (view) => {
      for (const pendingEntry of pendingEntries) pendingEntry.entry(view);
      const recordingView: KeyedView = {
        get: view.get,
        set: (table, key, row) => {
          writes.push({ after: row, before: view.get(table, key), key, table: table.name });
          view.set(table, key, row);
        },
      };
      entry(recordingView);
      return writes;
    }),
  ).match(
    (recorded) => recorded,
    // An entry that throws here records nothing, since its write reports the error when it is issued
    () => [],
  );
};
