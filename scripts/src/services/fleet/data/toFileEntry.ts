import type { FileEntry } from "#src/models/fleet/data/FileEntry";
import type { Dirent } from "node:fs";

import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";
import { stat } from "node:fs/promises";
import { join } from "node:path";

// A file another process removed during the walk is skipped. Other failures reach the caller
export const toFileEntry = async (absoluteDirectory: string, entry: Dirent): Promise<FileEntry | undefined> => {
  const absolutePath = join(absoluteDirectory, entry.name);
  return matchNotFoundAsync(
    async () => {
      const { size } = await stat(absolutePath);
      return { name: entry.name, sha256: await getFileSha256(absolutePath), size };
    },
    (file) => file,
    () => {
      console.info(`skipped ${absolutePath}: it was removed while it was listed`);
      return undefined;
    },
  );
};
