import { getSystemTarPath } from "#src/services/shared/getSystemTarPath";
import { runGit } from "#src/services/shared/runGit";
import { ARCHIVE_FILENAME, CENSUS_EXPORT_NAME, TREE_DIRECTORY_NAME } from "#src/services/sweeps/directives/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { spawnSync } from "@esposter/shared-node/child-process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

// The committed tree, as `git archive` writes it, extracted under the base folder. The working tree is never read
export const exportTree = (root: string, base: string): string => {
  const archivePath = join(base, ARCHIVE_FILENAME);
  const tree = join(base, TREE_DIRECTORY_NAME);
  runGit(["archive", "--format=tar", `--output=${archivePath.replaceAll("\\", "/")}`, "HEAD"], root);
  mkdirSync(tree);
  const result = spawnSync(getSystemTarPath(), ["-xf", archivePath.replaceAll("\\", "/"), "-C", tree], {
    encoding: "utf8",
  });
  rmSync(archivePath, { force: true });
  if (result.status !== 0)
    throw new InvalidOperationError(Operation.Create, CENSUS_EXPORT_NAME, `the tree did not extract: ${result.stderr}`);
  return tree;
};
