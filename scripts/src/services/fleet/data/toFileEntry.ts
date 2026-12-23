import type { FileEntry } from "#src/models/fleet/data/FileEntry";
import type { Dirent } from "node:fs";

import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";
import { lstat } from "node:fs/promises";
import { join } from "node:path";

// A file another process removed during the walk is skipped. Other failures reach the caller
export const toFileEntry = async (
  absoluteDirectory: string,
  entry: Dirent,
  previous: Readonly<Record<string, string>>,
  current: Record<string, string>,
  cutoffNs: bigint,
): Promise<FileEntry | undefined> => {
  const absolutePath = join(absoluteDirectory, entry.name);
  return matchNotFoundAsync(
    async () => {
      const file = await lstat(absolutePath, { bigint: true });
      if (!file.isFile()) return undefined;
      const size = Number(file.size);
      if (file.ctimeNs >= cutoffNs) return { name: entry.name, sha256: await getFileSha256(absolutePath), size };
      // Restoring the modification time after a rewrite still changes ctime. A replacement can also change
      // The device or inode. Keep the nanosecond fields as integers throughout.
      const key = [file.dev, file.ino, file.size, file.mtimeNs, file.ctimeNs, entry.name].join(":");
      const sha256 = previous[key] ?? (await getFileSha256(absolutePath));
      current[key] = sha256;
      return { name: entry.name, sha256, size };
    },
    (file) => file,
    () => {
      console.info(`skipped ${absolutePath}: it was removed while it was listed`);
      return undefined;
    },
  );
};
