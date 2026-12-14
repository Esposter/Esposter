import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { readQuestionFiles } from "#src/services/sweeps/ledgerCoverage/readQuestionFiles";
import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";
import { getOrCreate } from "@esposter/shared";

// What the trailers are resolved against, read from the working tree in one listing: the files under each tracked path
// And the files each file-based question judges
export const readLedgerEventExpansion = (): LedgerEventExpansion => {
  const trackedFiles = readTrackedFiles();
  const pathFilesMap = new Map<string, string[]>();
  for (const file of trackedFiles) {
    let path = file;
    while (path !== "") {
      getOrCreate(pathFilesMap, path, () => []).push(file);
      path = path.slice(0, Math.max(path.lastIndexOf("/"), 0));
    }
  }
  return { pathFilesMap, questionFiles: readQuestionFiles(trackedFiles) };
};
