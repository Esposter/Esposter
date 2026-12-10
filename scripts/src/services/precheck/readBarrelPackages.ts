import type { ChangedFile } from "#src/models/queue/ChangedFile";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { existsSync } from "node:fs";
import { join } from "node:path";

// A package whose source changed in any way may have a stale barrel, so each is named once. A file changed in place can
// Still move a barrel, since a module is listed only when it exports something, which an edit can add or take away. A
// Package the change removed has no source left to hold a barrel, so it is not named
export const readBarrelPackages = (changedFiles: ChangedFile[]): string[] => {
  const packageDirectories = changedFiles
    .map(({ path }) => /^(?<packageDirectory>packages\/[^/]+)\/src\//u.exec(path)?.groups?.packageDirectory)
    .filter(
      (packageDirectory): packageDirectory is string =>
        packageDirectory !== undefined && existsSync(join(REPOSITORY_ROOT, packageDirectory)),
    );
  return [...new Set(packageDirectories)].toSorted();
};
