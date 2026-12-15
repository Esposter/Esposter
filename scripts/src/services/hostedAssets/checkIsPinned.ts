import { REMOTE_MAIN_REF, REMOTE_QUEUE_REF } from "#src/services/shared/constants";

// Whether a remote ref is one whose head aborts the walk when its index is missing
export const checkIsPinned = (name: string): boolean => {
  const pinnedRefs: string[] = [REMOTE_MAIN_REF, REMOTE_QUEUE_REF];
  return pinnedRefs.includes(name);
};
