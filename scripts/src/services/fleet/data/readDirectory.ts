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
import { readFileSync, rmSync } from "node:fs";
import { opendir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";

const digestCacheSchema = z.record(z.string(), z.hash("sha256"));
// A coarse timestamp can cover two seconds. Only trust changes older than that at the start of the listing.
const CHANGE_WINDOW_SECONDS = 2;
// List regular files by content and size, and collect child directory names. Digest one bounded batch at a time.
// A link to a folder is listed as the folder, since a component's layout holds each block as a link; one to a file is
// Omitted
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
  const cutoffNs = Temporal.Now.instant().subtract({ seconds: CHANGE_WINDOW_SECONDS }).epochNanoseconds;
  const address = getContentAddress(resolve(absoluteDirectory));
  // The v1 digest at this path is not read, so it is removed beside the v2 file that replaces it.
  getResult(() => {
    rmSync(join(CACHE_ROOT, "fleet-digests", `${address}.json`), { force: true });
  }).match(noop, (error) => {
    console.warn(`Could not remove superseded fleet listing for ${absoluteDirectory}`, error);
  });
  const cachePath = join(CACHE_ROOT, "fleet-digests", `${address}.v2.json`);
  // A missing or damaged local listing is rebuilt from the source files.
  const previous = getResult(() => digestCacheSchema.parse(parseMachineJson(readFileSync(cachePath, "utf8")))).unwrapOr(
    {},
  );
  const current: Record<string, string> = {};
  let batch: Dirent[] = [];
  const flush = async (): Promise<void> => {
    const entries = await Promise.all(
      batch.map((entry) => toFileEntry(absoluteDirectory, entry, previous, current, cutoffNs)),
    );
    for (const entry of entries) if (entry !== undefined) contents.files.push(entry);
    batch = [];
  };
  for await (const entry of directory)
    if (entry.isDirectory() || (entry.isSymbolicLink() && checkIsDirectory(join(absoluteDirectory, entry.name))))
      contents.directories.push(entry.name);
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
