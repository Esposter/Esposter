import type { ContentSyncState } from "#src/models/resource/contentSync/ContentSyncState";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

export const stay = (state: ContentSyncState): ContentSyncTransition => ({ effects: [], state });
