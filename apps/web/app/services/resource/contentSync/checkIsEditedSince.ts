import type { SavingContentSync } from "#src/models/resource/contentSync/ContentSyncState";

// An edit the save in flight does not yet hold: one made since it was sent, or one asked for behind it in `next`
export const checkIsEditedSince = (state: SavingContentSync) => state.isEdited || state.next !== undefined;
