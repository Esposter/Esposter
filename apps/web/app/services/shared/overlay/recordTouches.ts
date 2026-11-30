import type { Entry } from "#src/models/shared/overlay/Entry";
import type { SlotFor } from "#src/models/shared/overlay/SlotFor";
import type { TouchedKey } from "#src/models/shared/overlay/TouchedKey";

import { withDraft } from "#src/services/shared/overlay/withDraft";

// Runs an entry once over a fresh draft, so each read and write answers from held state and nothing it writes outlives
// The run. The keys it touched are the write's queue keys, and its result is dropped with the draft. A throwing entry
// Still clears its draft on the way out, so the writes it made before the throw do not outlive it
export const recordTouches = (slotFor: SlotFor, entry: Entry): TouchedKey[] =>
  withDraft(slotFor, (view, draft) => {
    entry(view);
    return draft.touches;
  });
