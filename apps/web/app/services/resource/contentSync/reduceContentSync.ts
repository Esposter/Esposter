import type { ContentSyncEvent } from "#src/models/resource/contentSync/ContentSyncEvent";
import type { ContentSyncState } from "#src/models/resource/contentSync/ContentSyncState";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncEffectType } from "#src/models/resource/contentSync/ContentSyncEffect";
import { ContentSyncEventType } from "#src/models/resource/contentSync/ContentSyncEvent";
import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";
import { acknowledge } from "#src/services/resource/contentSync/acknowledge";
import { answerReload } from "#src/services/resource/contentSync/answerReload";
import { arriveRow } from "#src/services/resource/contentSync/arriveRow";
import { read } from "#src/services/resource/contentSync/read";
import { readContent } from "#src/services/resource/contentSync/readContent";
import { send } from "#src/services/resource/contentSync/send";
import { stay } from "#src/services/resource/contentSync/stay";
import { exhaustiveGuard } from "@esposter/shared";

// The one statement of how an opening's content moves between the screen and the server. Pure: it returns the next
// State and the effects the driver runs, so every interleaving of edits, answers and other writers' rows is checked
// Against it without a network (openspec/specs/architecture/content-sync/design.md)
export const reduceContentSync = (state: ContentSyncState, event: ContentSyncEvent): ContentSyncTransition => {
  if (event.type === ContentSyncEventType.Read) return read(state, event.version, event.hash);
  // A restore before the first read lands reads again at once: the newer read aborts the one in flight, so only content
  // Read after the restore applies
  else if (state.kind === ContentSyncKind.Unread)
    return event.type === ContentSyncEventType.ReloadRequested
      ? { effects: [{ type: ContentSyncEffectType.ReadContent }], state }
      : stay(state);

  switch (event.type) {
    case ContentSyncEventType.Edited:
      if (state.kind === ContentSyncKind.Saving) return stay({ ...state, isEdited: true });
      else if (state.kind === ContentSyncKind.Adopting)
        return stay({ base: state.base, kind: ContentSyncKind.Conflict, remoteVersion: state.remoteVersion });
      else if (state.kind === ContentSyncKind.Conflict) return stay(state);
      else return stay({ base: state.base, kind: ContentSyncKind.Dirty });
    case ContentSyncEventType.MineKept:
      // The local content is written as the newest version over the other writer's, which stays in history
      return state.kind === ContentSyncKind.Conflict
        ? {
            effects: [{ type: ContentSyncEffectType.RequestSave }],
            state: { base: { hash: "", json: "", version: state.remoteVersion }, kind: ContentSyncKind.Dirty },
          }
        : stay(state);
    case ContentSyncEventType.ReloadRequested:
      // A restore during a save waits for its answer, so the save in flight is never forgotten beside a second one. The
      // Edits held for it are the ones the restore replaces
      if (state.kind === ContentSyncKind.Saving) {
        const { next: _next, ...saving } = state;
        return stay({ ...saving, isEdited: false, isReloading: true });
      }
      return readContent(state.base, state.base.version);
    case ContentSyncEventType.RowArrived:
      return arriveRow(state, event.version, event.hash);
    case ContentSyncEventType.SaveAcknowledged:
      // An answer the opening no longer waits on — a restore took over while it was in flight — still moves the clock
      return state.kind === ContentSyncKind.Saving
        ? acknowledge(state, event.version, event.hash)
        : stay(
            event.version > state.base.version ? { ...state, base: { ...state.base, version: event.version } } : state,
          );
    case ContentSyncEventType.SaveRefused:
      return state.kind === ContentSyncKind.Dirty || state.kind === ContentSyncKind.Synced
        ? stay({ base: state.base, kind: ContentSyncKind.Failed })
        : stay(state);
    case ContentSyncEventType.SaveRejected:
      if (state.kind !== ContentSyncKind.Saving) return stay(state);
      else if (state.isReloading) return answerReload(state, state.base);
      // Another writer moved the version on, so the person chooses once the row names it
      else if (event.isStale)
        return {
          effects: [{ type: ContentSyncEffectType.ReadRow }],
          state: {
            base: state.base,
            kind: ContentSyncKind.Conflict,
            remoteVersion: Math.max(state.remoteVersion ?? 0, state.base.version + 1),
          },
        };
      // The latest content is tried once more when a save was asked for after the failed one; otherwise the edit
      // Stays on screen as Failed until the next edit asks again
      else if (state.next) return send(state.base, state.next, state.isEdited);
      else return stay({ base: state.base, kind: ContentSyncKind.Failed });
    case ContentSyncEventType.SaveRequested:
      if (state.kind === ContentSyncKind.Saving) return stay({ ...state, isEdited: false, next: event.snapshot });
      else if (state.kind === ContentSyncKind.Adopting || state.kind === ContentSyncKind.Conflict) return stay(state);
      else return send(state.base, event.snapshot);
    case ContentSyncEventType.Seeded:
      return stay({ ...state, base: { ...state.base, json: event.json } });
    case ContentSyncEventType.TheirsTaken:
      return state.kind === ContentSyncKind.Conflict ? readContent(state.base, state.remoteVersion) : stay(state);
    default:
      return exhaustiveGuard(event);
  }
};
