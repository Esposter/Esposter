import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { getPathFilesMap } from "#src/services/sweeps/ledgerCoverage/getPathFilesMap";
import { readQuestionFiles } from "#src/services/sweeps/ledgerCoverage/readQuestionFiles";
import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";

// What the trailers are resolved against, read from the working tree in one listing: the files under each tracked path
// And the files each file-based question judges
export const readLedgerEventExpansion = (): LedgerEventExpansion => {
  const trackedFiles = readTrackedFiles();
  return { pathFilesMap: getPathFilesMap(trackedFiles), questionFiles: readQuestionFiles(trackedFiles) };
};
