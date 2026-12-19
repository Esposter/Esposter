import type { BlockFile } from "#src/models/genshinAssets/shared/BlockFile";

import { InvalidOperationError, Operation } from "@esposter/shared";
import { mkdir, symlink } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

// Each file symlinked under the destination where it stands under the source, so AnimeStudio reads a folder of links as
// The blocks themselves, its CAB map's paths relative to that folder are the blocks' own, and no block is copied
export const linkBlockFiles = async (files: BlockFile[], source: string, destination: string): Promise<void> => {
  const links = await Promise.allSettled(
    files.map(async ({ path }) => {
      const link = join(destination, path);
      const directory = dirname(link);
      await mkdir(directory, { recursive: true });
      await symlink(relative(directory, join(source, path)), link, "file");
    }),
  );
  const failed = links.find((link) => link.status === "rejected");
  if (failed)
    throw failed.reason instanceof Error
      ? failed.reason
      : new InvalidOperationError(Operation.Create, destination, String(failed.reason));
};
