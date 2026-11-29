import type { ContentBase } from "#src/models/resource/contentSync/ContentBase";
import type { SavingContentSync } from "#src/models/resource/contentSync/ContentSyncState";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";
import { checkIsEditedSince } from "#src/services/resource/contentSync/checkIsEditedSince";
import { readContent } from "#src/services/resource/contentSync/readContent";
import { stay } from "#src/services/resource/contentSync/stay";

// The restore asked for during the save goes ahead once the save answers, unless the person edited after asking
export const answerReload = (state: SavingContentSync, base: ContentBase): ContentSyncTransition =>
  checkIsEditedSince(state)
    ? stay({
        base,
        kind: ContentSyncKind.Conflict,
        remoteVersion: Math.max(state.remoteVersion ?? 0, base.version + 1),
      })
    : readContent(base, base.version);
