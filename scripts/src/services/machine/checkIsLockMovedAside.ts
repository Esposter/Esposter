import { matchNotFound } from "#src/services/shared/matchNotFound";
import { renameSync } from "node:fs";

// Moves the lock aside, which is false when there was no lock at the path to move
export const checkIsLockMovedAside = (path: string, movedPath: string): boolean =>
  matchNotFound(
    () => {
      renameSync(path, movedPath);
    },
    () => true,
    () => false,
  );
