import {
  PROCESS_ENTRY_REGEX,
  REMOVE_PREFIX,
  TEMPLATE_KEY_REGEX,
  TEMPLATE_ROOT,
  TEMPLATE_UNUSED_MILLISECONDS,
} from "#src/services/constants";
import { getResult, noop } from "@esposter/shared";
import { checkIsNotFound } from "@esposter/shared-node/check-is-not-found";
import { checkIsProcessRunning } from "@esposter/shared-node/check-is-process-running";
import { randomBytes } from "node:crypto";
import { readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

// A build, a copy or a removal is named by the process that made it, and a process that has exited is one nothing
// Reads, so the next process to make a copy or a build removes it. A file rarely disposes its database, and a worker
// Can end without an exit event, so this is what keeps those folders from piling up in the temporary folder
// A template is removed once no run has read it for its age. A worktree on another lockfile may still read a template
// That this checkout's runs no longer use, so the age is the template's last use, which a read renews, and not its key
const checkIsUnusedTemplate = (path: string) => {
  const modifiedMilliseconds = statSync(path, { throwIfNoEntry: false })?.mtimeMs;
  return modifiedMilliseconds !== undefined && Date.now() - modifiedMilliseconds > TEMPLATE_UNUSED_MILLISECONDS;
};
// On Windows a database's files stay locked while the Miniflare process that opened them runs, which can outlive the
// Test process that started it. A locked entry is left for a later run to remove once it unlocks, rather than failing
// The file that happened to make the next copy. The judgement is taken here, immediately before the rename, so a read
// That renewed the template before this point keeps it
// The entry is renamed aside before its recursive removal starts, so a read that looks the template up finds the
// Whole template or none of it, never the half a removal in progress has taken apart. The aside is
// Named by this process, as a copy or a build is, so a removal a locked file stops is one a later run removes
// Once this process has exited
const removeEntry = (path: string, checkIsAbandoned: () => boolean) => {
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

export const removeAbandonedEntries = (): void => {
  for (const entry of readdirSync(TEMPLATE_ROOT)) {
    const path = join(TEMPLATE_ROOT, entry);
    const processId = Number(PROCESS_ENTRY_REGEX.exec(entry)?.groups?.processId);
    if (processId) removeEntry(path, () => !checkIsProcessRunning(processId));
    else if (TEMPLATE_KEY_REGEX.test(entry)) removeEntry(path, () => checkIsUnusedTemplate(path));
  }
};
