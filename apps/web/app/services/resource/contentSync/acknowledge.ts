import type { ContentBase } from "#src/models/resource/contentSync/ContentBase";
import type { SavingContentSync } from "#src/models/resource/contentSync/ContentSyncState";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";
import { answerReload } from "#src/services/resource/contentSync/answerReload";
import { checkIsEditedSince } from "#src/services/resource/contentSync/checkIsEditedSince";
import { readContent } from "#src/services/resource/contentSync/readContent";
import { send } from "#src/services/resource/contentSync/send";
import { stay } from "#src/services/resource/contentSync/stay";

// A save's answer moves the base to what it stored. A newer row seen meanwhile is then another writer's: adopted when
// Nothing was edited since, a conflict otherwise. Without one, the latest save asked for goes next
export const acknowledge = (state: SavingContentSync, version: number, hash: string): ContentSyncTransition => {
  // A compare-and-set answers one past the base, so the clamp only keeps the clock from going back on a broken answer
  const base: ContentBase = { hash, json: state.sent.json, version: Math.max(version, state.base.version) };
  const isEdited = checkIsEditedSince(state);
  if (state.isReloading) return answerReload(state, base);
  else if (state.remoteVersion !== undefined && state.remoteVersion > version)
    return isEdited
      ? stay({ base, kind: ContentSyncKind.Conflict, remoteVersion: state.remoteVersion })
      : readContent(base, state.remoteVersion);
  else if (state.next) return send(base, state.next, state.isEdited);
  else return stay({ base, kind: state.isEdited ? ContentSyncKind.Dirty : ContentSyncKind.Synced });
};
