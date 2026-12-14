import { readQuestionFiles } from "#src/services/sweeps/ledgerCoverage/readQuestionFiles";
import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";

// Each file-based question's cells, the tracked files it judges, each spelled as a unit cell: the path in backticks
export const readTrackedQuestionUnits = (
  questionFiles: Readonly<Record<string, readonly string[]>> = readQuestionFiles(readTrackedFiles()),
): Record<string, string[]> =>
  Object.fromEntries(
    Object.entries(questionFiles).map(([ledger, files]) => [ledger, files.map((file) => `\`${file}\``)]),
  );
