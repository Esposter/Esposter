import type { ContentSyncEffect } from "#src/models/resource/contentSync/ContentSyncEffect";
import type { ContentSyncState } from "#src/models/resource/contentSync/ContentSyncState";

export interface ContentSyncTransition {
  effects: ContentSyncEffect[];
  state: ContentSyncState;
}
