import { EMPTY_LOCK_GRACE_MILLISECONDS } from "#src/services/machine/constants";
import { matchNotFound } from "#src/services/shared/matchNotFound";
import { statSync } from "node:fs";

// A lock with no process id yet is its writer's while it is fresh, since the writer writes its id in just after
// Creating it
export const checkIsLockFresh = (path: string): boolean =>
  matchNotFound(
    () => statSync(path).mtimeMs,
    (mtimeMilliseconds) => Date.now() - mtimeMilliseconds < EMPTY_LOCK_GRACE_MILLISECONDS,
    () => false,
  );
