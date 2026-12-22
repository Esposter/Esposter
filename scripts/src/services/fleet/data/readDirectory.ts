import type { DirectoryContents } from "#src/models/fleet/data/DirectoryContents";
import type { Dirent } from "node:fs";

import { checkIsDirectory } from "#src/services/fleet/data/checkIsDirectory";
import { STAT_CONCURRENCY } from "#src/services/fleet/data/constants";
import { toFileEntry } from "#src/services/fleet/data/toFileEntry";
import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { writeFileAtomically } from "#src/services/shared/writeFileAtomically";
import { getResult, noop } from "@esposter/shared";
import { CACHE_ROOT, getContentAddress } from "@esposter/shared-node/cache";
import { readFileSync } from "node:fs";
import { opendir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";

const digestCacheSchema = z.record(z.string(), z.hash("sha256"));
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
  const cachePath = join(CACHE_ROOT, "fleet-digests", `${getContentAddress(resolve(absoluteDirectory))}.json`);
  // A missing or damaged local listing is rebuilt from the source files.
  const previous = getResult(() => digestCacheSchema.parse(parseMachineJson(readFileSync(cachePath, "utf8")))).unwrapOr(
    {},
  );
  const current: Record<string, string> = {};
  let batch: Dirent[] = [];
  const flush = async (): Promise<void> => {
    const entries = await Promise.all(batch.map((entry) => toFileEntry(absoluteDirectory, entry, previous, current)));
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
  const keys = Object.keys(current);
  if (keys.length !== Object.keys(previous).length || keys.some((key) => !Object.hasOwn(previous, key)))
    getResult(() => {
      writeFileAtomically(cachePath, JSON.stringify(current));
    }).match(noop, (error) => {
      console.warn(`Could not cache fleet listing for ${absoluteDirectory}`, error);
    });
  return contents;
};
