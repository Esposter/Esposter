import type { ContentBase } from "#src/models/resource/contentSync/ContentBase";
import type { ContentSyncState } from "#src/models/resource/contentSync/ContentSyncState";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncEffectType } from "#src/models/resource/contentSync/ContentSyncEffect";
import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";
import { stay } from "#src/services/resource/contentSync/stay";

// A read is taken only by an opening that has none yet or is adopting: an adoption an edit interrupted has become a
// Conflict, so the content the read brings is not applied over that edit
export const read = (state: ContentSyncState, version: number, hash: string): ContentSyncTransition => {
  const base: ContentBase = { hash, json: "", version };
  if (state.kind === ContentSyncKind.Unread)
    return { effects: [{ type: ContentSyncEffectType.ApplyRead }], state: { base, kind: ContentSyncKind.Synced } };
  else if (state.kind !== ContentSyncKind.Adopting) return stay(state);
  // A read answered before the opening's own save landed is older than the base, so it is read again: a fresh read is
  // Never older than a version the server confirmed
  else if (version < state.base.version) return { effects: [{ type: ContentSyncEffectType.ReadContent }], state };
  // The read is the newest content there is when it lands, so it settles the adoption; content that moved on since
  // Brings its own row, which adopts again
  else return { effects: [{ type: ContentSyncEffectType.ApplyRead }], state: { base, kind: ContentSyncKind.Synced } };
};
