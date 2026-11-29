import type { ContentBase } from "#src/models/resource/contentSync/ContentBase";
import type { ContentSnapshot } from "#src/models/resource/contentSync/ContentSnapshot";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncEffectType } from "#src/models/resource/contentSync/ContentSyncEffect";
import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";

// A save of content the server already holds writes nothing, so the content is Synced rather than sent again
export const send = (base: ContentBase, snapshot: ContentSnapshot, isEdited = false): ContentSyncTransition =>
  snapshot.json === base.json
    ? { effects: [], state: { base, kind: isEdited ? ContentSyncKind.Dirty : ContentSyncKind.Synced } }
    : {
        effects: [{ snapshot, type: ContentSyncEffectType.Send, version: base.version }],
        state: { base, isEdited, isReloading: false, kind: ContentSyncKind.Saving, sent: snapshot },
      };
