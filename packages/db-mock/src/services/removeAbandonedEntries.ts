import { checkIsUnusedTemplate } from "#src/services/checkIsUnusedTemplate";
import { PROCESS_ENTRY_REGEX, TEMPLATE_KEY_REGEX, TEMPLATE_ROOT } from "#src/services/constants";
import { removeEntry } from "#src/services/removeEntry";
import { checkIsProcessRunning } from "@esposter/shared-node/check-is-process-running";
import { readdirSync } from "node:fs";
import { join } from "node:path";

// A build, a copy or a removal is named by the process that made it, and a process that has exited is one nothing
// Reads, so the next process to make a copy or a build removes it. A file rarely disposes its database, and a worker
// Can end without an exit event, so this is what keeps those folders from piling up in the temporary folder
export const removeAbandonedEntries = (): void => {
  for (const entry of readdirSync(TEMPLATE_ROOT)) {
    const path = join(TEMPLATE_ROOT, entry);
    const processId = Number(PROCESS_ENTRY_REGEX.exec(entry)?.groups?.processId);
    if (processId) removeEntry(path, () => !checkIsProcessRunning(processId));
    else if (TEMPLATE_KEY_REGEX.test(entry)) removeEntry(path, () => checkIsUnusedTemplate(path));
  }
};
