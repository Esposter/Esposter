import type { DirectoryContents } from "#src/models/fleet/data/DirectoryContents";
import type { Dirent } from "node:fs";

import { checkIsDirectory } from "#src/services/fleet/data/checkIsDirectory";
import { STAT_CONCURRENCY } from "#src/services/fleet/data/constants";
import { toFileEntry } from "#src/services/fleet/data/toFileEntry";
import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";
import { opendir } from "node:fs/promises";

// List regular files by content and size, and collect child directory names. Digest one bounded batch at a time.
// A missing directory lists as empty
export const readDirectory = async (absoluteDirectory: string): Promise<DirectoryContents> => {
  const contents: DirectoryContents = { directories: [], files: [] };
  if (!checkIsDirectory(absoluteDirectory)) return contents;
  const directory = await matchNotFoundAsync(
    () => opendir(absoluteDirectory),
    (handle) => handle,
    () => undefined,
  );
  if (directory === undefined) return contents;
  let batch: Dirent[] = [];
  const flush = async (): Promise<void> => {
    const entries = await Promise.all(batch.map((entry) => toFileEntry(absoluteDirectory, entry)));
    for (const entry of entries) if (entry !== undefined) contents.files.push(entry);
    batch = [];
  };
  for await (const entry of directory)
    if (entry.isDirectory()) contents.directories.push(entry.name);
    else if (entry.isFile()) {
      batch.push(entry);
      if (batch.length === STAT_CONCURRENCY) await flush();
    }

  await flush();
  return contents;
};
