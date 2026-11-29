import type { ContentSyncState } from "#src/models/resource/contentSync/ContentSyncState";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";
import { readContent } from "#src/services/resource/contentSync/readContent";
import { stay } from "#src/services/resource/contentSync/stay";
import { exhaustiveGuard } from "@esposter/shared";

// A row is another writer's only when its version is newer than the base: a late row of this opening's own earlier
// Save is at or below it. A newer version naming the same content only moves the base on
export const arriveRow = (
  state: Exclude<ContentSyncState, { kind: typeof ContentSyncKind.Unread }>,
  version: number,
  hash: string,
): ContentSyncTransition => {
  const { base } = state;
  if (version <= base.version) return stay(state);
  else if (hash === base.hash) return stay({ ...state, base: { ...base, version } });

  switch (state.kind) {
    case ContentSyncKind.Synced:
      return readContent(base, version);
    case ContentSyncKind.Dirty:
    case ContentSyncKind.Failed:
      return stay({ base, kind: ContentSyncKind.Conflict, remoteVersion: version });
    case ContentSyncKind.Adopting:
      return stay({ ...state, remoteVersion: Math.max(state.remoteVersion, version) });
    case ContentSyncKind.Conflict:
    case ContentSyncKind.Saving:
      return stay({ ...state, remoteVersion: Math.max(state.remoteVersion ?? version, version) });
    default:
      return exhaustiveGuard(state);
  }
};
