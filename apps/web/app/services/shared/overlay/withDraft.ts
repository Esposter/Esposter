import type { KeyedView } from "#src/models/shared/overlay/KeyedView";
import type { OverlayDraft } from "#src/models/shared/overlay/OverlayDraft";
import type { SlotFor } from "#src/models/shared/overlay/SlotFor";

import { clearDraft } from "#src/services/shared/overlay/clearDraft";
import { createDraft } from "#src/services/shared/overlay/createDraft";
import { createKeyedView } from "#src/services/shared/overlay/createKeyedView";
import { withFinalizer } from "@esposter/shared";

// Runs a body over a fresh draft and its view, and clears the draft on the way out however the body resolves, so the
// Overrides one run made never outlive it. Every run that answers from held state goes through here, so none can
// Leave its draft uncleared
export const withDraft = <TResult>(
  slotFor: SlotFor,
  body: (view: KeyedView, draft: OverlayDraft) => TResult,
): TResult => {
  const draft = createDraft();
  return withFinalizer(
    () => body(createKeyedView(slotFor, draft), draft),
    () => {
      clearDraft(draft);
    },
  );
};
