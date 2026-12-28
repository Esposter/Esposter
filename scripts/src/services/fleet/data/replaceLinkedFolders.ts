import { assertEveryPath } from "#src/services/fleet/data/assertEveryPath";
import { checkIsContainedPath } from "#src/services/fleet/data/checkIsContainedPath";
import { withStagedFolders } from "#src/services/shared/withStagedFolders";
import { lstatSync } from "node:fs";
import { cp, realpath } from "node:fs/promises";
import { join } from "node:path";

// Replaces each linked folder on the way to the directories with a copy of what it leads to, before a copy unpacks
// Into them. A component's blocks are links into a store other components share, which another machine's files must
// Never be written into, and tar refuses to unpack through a link. The folder a copy names, the first segment, is
// Left as it is, since a whole folder kept on another disk is its owner's link
export const replaceLinkedFolders = async (parityDirectory: string, directories: Iterable<string>): Promise<void> => {
  const paths = [...directories];
  assertEveryPath(paths, checkIsContainedPath, "is not a directory inside the parity directory");
  // A folder is added after every folder above it, so a link inside a replaced folder is replaced in its copy
  const folders = new Set<string>();
  for (const path of paths) {
    const segments = path.split("/");
    for (let depth = 2; depth <= segments.length; depth++)
      folders.add(join(parityDirectory, ...segments.slice(0, depth)));
  }
  for (const folder of folders)
    if (lstatSync(folder, { throwIfNoEntry: false })?.isSymbolicLink())
      /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: a folder is replaced
         before any folder under it is read */
      await withStagedFolders({ folder }, async (staged) =>
        cp(await realpath(folder), staged.folder, { preserveTimestamps: true, recursive: true }),
      );
};
