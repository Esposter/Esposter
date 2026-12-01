import type { ContentSyncState } from "#src/models/resource/contentSync/ContentSyncState";

// One opening's content sync machine, and the resource its first read bound it to
export interface ContentSync {
  opening: symbol;
  resourceId: string;
  state: ContentSyncState;
}
