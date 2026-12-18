import type { DuplicateCodeClone } from "#src/models/sweeps/duplicateCode/DuplicateCodeClone";
import type { DuplicateCodeFinding } from "#src/models/sweeps/duplicateCode/DuplicateCodeFinding";
import type { DuplicateCodeFragment } from "#src/models/sweeps/duplicateCode/DuplicateCodeFragment";

import { checkIsRangeFree } from "#src/services/sweeps/duplicateCode/checkIsRangeFree";
import { checkIsRegisterFile } from "#src/services/sweeps/duplicateCode/checkIsRegisterFile";
import { getCloneLineRange } from "#src/services/sweeps/duplicateCode/getCloneLineRange";
import { getDataRowLines } from "#src/services/sweeps/duplicateCode/getDataRowLines";
import { getDeclarationLines } from "#src/services/sweeps/duplicateCode/getDeclarationLines";
import { getLeadingImportLines } from "#src/services/sweeps/duplicateCode/getLeadingImportLines";
import { getNonImportLines } from "#src/services/sweeps/duplicateCode/getNonImportLines";
import { getPath } from "#src/services/sweeps/duplicateCode/getPath";
import { getRecordRowLines } from "#src/services/sweeps/duplicateCode/getRecordRowLines";
import { memoize } from "#src/services/sweeps/duplicateCode/memoize";

/**
 * Each reader gives the data lines of a file: one kind of non-logic read as data, a declaration or wiring, the rows of
 * an Enum-keyed record, or the numeric and colour rows of a table. A clone free of code under any reader is a copy of
 * that non-logic alone, where a file's code under a reader is every line that is neither an import nor one of its data
 * lines.
 */
const DATA_LINE_READERS: ((text: string) => Set<number>)[] = [getDeclarationLines, getRecordRowLines, getDataRowLines];

/**
 * Every clone jscpd found, as a finding, except the ones that are non-logic in both files, and the ones a Claude plugin
 * cannot share: a clone across two plugins, since each installs standalone, and a clone of two register files, since
 * the Engine keeps each `$` call in the file that makes it. `readSource` and `readPluginRoot` are passed in so the
 * filter reads the same text the clone was found in, and a test can supply both.
 */
export const getDuplicateCodeFindings = (
  clones: DuplicateCodeClone[],
  readSource: (sourceId: string) => string,
  readPluginRoot: (sourceId: string) => string | undefined = () => undefined,
): DuplicateCodeFinding[] => {
  const readSourceOnce = memoize(readSource);
  const readNonImportLines = memoize((sourceId) => getNonImportLines(readSourceOnce(sourceId)));
  const readLeadingImportLines = memoize((sourceId) => getLeadingImportLines(readSourceOnce(sourceId)));
  const readPluginRootOnce = memoize(readPluginRoot);
  const readCodeLinesReaders = [
    readNonImportLines,
    ...DATA_LINE_READERS.map((readDataLines) =>
      memoize((sourceId) => {
        const dataLines = readDataLines(readSourceOnce(sourceId));
        return new Set([...readNonImportLines(sourceId)].filter((line) => !dataLines.has(line)));
      }),
    ),
  ];
  const readCloneLines = (fragment: DuplicateCodeFragment) => ({
    ...getCloneLineRange(readSourceOnce(fragment.sourceId), fragment),
    sourceId: fragment.sourceId,
  });
  const findings: DuplicateCodeFinding[] = [];
  for (const { duplicationA, duplicationB } of clones) {
    const pluginRootA = readPluginRootOnce(duplicationA.sourceId);
    const pluginRootB = readPluginRootOnce(duplicationB.sourceId);
    if (pluginRootA && pluginRootB && pluginRootA !== pluginRootB) continue;
    if (
      checkIsRegisterFile(duplicationA.sourceId, pluginRootA) &&
      checkIsRegisterFile(duplicationB.sourceId, pluginRootB)
    )
      continue;
    // Each side is read as the lines the clone covers whole, so a statement it only touches at an edge is not in it
    const fragments = [readCloneLines(duplicationA), readCloneLines(duplicationB)] as const;
    const checkIsEveryRangeFree = (readLines: (sourceId: string) => Set<number>) =>
      fragments.every(({ endLine, sourceId, startLine }) => checkIsRangeFree(startLine, endLine, readLines(sourceId)));
    // Two files sharing an import block run from it into their bodies.
    // So a clone reaching a leading import line is a shared block, not a copied body.
    // No clone can include an import line.
    if (
      !checkIsEveryRangeFree(readLeadingImportLines) ||
      readCodeLinesReaders.some((readLines) => checkIsEveryRangeFree(readLines))
    )
      continue;

    const [fragmentA, fragmentB] = fragments;
    findings.push({
      lines: Math.min(fragmentA.endLine - fragmentA.startLine, fragmentB.endLine - fragmentB.startLine) + 1,
      paths: [getPath(fragmentA.sourceId, fragmentA.startLine), getPath(fragmentB.sourceId, fragmentB.startLine)],
    });
  }
  return findings.toSorted((firstFinding, secondFinding) => secondFinding.lines - firstFinding.lines);
};
