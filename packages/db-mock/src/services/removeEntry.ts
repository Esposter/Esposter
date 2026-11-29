import { REMOVE_PREFIX, TEMPLATE_ROOT } from "#src/services/constants";
import { getResult, noop } from "@esposter/shared";
import { checkIsNotFound } from "@esposter/shared-node/check-is-not-found";
import { randomBytes } from "node:crypto";
import { renameSync, rmSync } from "node:fs";
import { join } from "node:path";

// On Windows a database's files stay locked while the Miniflare process that opened them runs, which can outlive the
// Test process that started it. A locked entry is left for a later run to remove once it unlocks, rather than failing
// The file that happened to make the next copy. The judgement is taken here, immediately before the rename, so a read
// That renewed the template before this point keeps it
// The entry is renamed aside before its recursive removal starts, so a read that looks the template up finds the
// Whole template or none of it, never the half a removal in progress has taken apart. The aside is
// Named by this process, as a copy or a build is, so a removal a locked file stops is one a later run removes
// Once this process has exited
export const removeEntry = (path: string, checkIsAbandoned: () => boolean): void => {
  if (!checkIsAbandoned()) return;
  const removingPath = join(TEMPLATE_ROOT, `${REMOVE_PREFIX}-${process.pid}-${randomBytes(8).toString("hex")}`);
  // The entry is kept where it was until the rename moves it aside, so the warning names whichever path holds it
  let keptPath = path;
  getResult(() => {
    renameSync(path, removingPath);
    keptPath = removingPath;
    rmSync(removingPath, { force: true, recursive: true });
  }).match(noop, (error) => {
    // An entry another run removed first is gone, which is the answer rather than a failure
    if (!checkIsNotFound(error))
      console.error(`Kept ${keptPath}, which a later run removes once nothing holds it open`, error);
  });
};
