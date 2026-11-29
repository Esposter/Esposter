import type { FileEntry } from "#src/models/fleet/data/FileEntry";
import type { Dirent } from "node:fs";

import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";
import { MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { stat } from "node:fs/promises";
import { join } from "node:path";

// A file another process removed between its listing and its stat is skipped, as the parity folder is written while
// It is read; any other failure still reaches the caller. Its mtime is truncated to the second, as tar writes it, so a
// File's copy reads the same mtime as its source
export const toFileEntry = async (absoluteDirectory: string, entry: Dirent): Promise<FileEntry | undefined> => {
  const absolutePath = join(absoluteDirectory, entry.name);
  return matchNotFoundAsync(
    () => stat(absolutePath),
    ({ mtimeMs, size }) => ({ mtime: Math.floor(mtimeMs / MILLISECONDS_PER_SECOND), name: entry.name, size }),
    () => {
      console.info(`skipped ${absolutePath}: it was removed while it was listed`);
      return undefined;
    },
  );
};
