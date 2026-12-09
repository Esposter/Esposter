import { FolderLayeringReason } from "#src/models/sweeps/folderLayering/FolderLayeringReason";
import { formatFolderLayeringFinding } from "#src/services/sweeps/folderLayering/formatFolderLayeringFinding";
import { readFolderLayeringFindings } from "#src/services/sweeps/folderLayering/readFolderLayeringFindings";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { describe, expect, test } from "vitest";

/** The `file-organization` skill's layer-by-kind rule held over every folder of apps, packages and scripts: a folder
 * holding two layers' kinds side by side is mixed, and a file sits in a folder named for its kind. A flat folder is
 * not held here: whether its files split by feature is the sole-consumer judgement the ledger's pass makes, so the
 * scan lists it as a candidate and this suite does not. */
describe("folderLayering", () => {
  test(
    "no source folder mixes layers or holds a file its layer folder does not allow",
    { timeout: TREE_READ_TIMEOUT_MS },
    () => {
      expect.hasAssertions();

      const offenders = readFolderLayeringFindings()
        .filter(({ reasons }) => reasons.some((reason) => reason !== FolderLayeringReason.Flat))
        .map((finding) => formatFolderLayeringFinding(finding));

      expect(offenders).toStrictEqual([]);
    },
  );
});
