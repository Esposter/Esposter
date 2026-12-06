import type { CaseBlock } from "#src/models/oxlint/sorting/CaseBlock";
import type { Context, ESTree, Fixer } from "@oxlint/plugins";

import { compareNames } from "#src/services/oxlint/sorting/compareNames";
import { checkHasBreakOrReturn } from "#src/services/oxlint/sorting/rules/sortSwitchCase/checkHasBreakOrReturn";
import { getBlockRange } from "#src/services/oxlint/sorting/rules/sortSwitchCase/getBlockRange";
import { getCaseName } from "#src/services/oxlint/sorting/rules/sortSwitchCase/getCaseName";
import { splitRuns } from "#src/services/oxlint/sorting/splitRuns";
import { takeOne } from "@esposter/shared";

// Reports each block that sorts before the block ahead of it, at the block's first case. The fix rewrites the blocks
// In order, and is left out when a run's tests are out of order, which their own report fixes first
export const reportCaseBlocks = (context: Context, cases: ESTree.SwitchCase[], hasUnsortedTests: boolean): void => {
  const blocks = splitRuns(cases, checkHasBreakOrReturn).flatMap((run): CaseBlock[] => {
    const [firstCase] = run;
    return firstCase
      ? [{ cases: run, isDefaultClause: run.some((caseNode) => !caseNode.test), name: getCaseName(context, firstCase) }]
      : [];
  });
  const lastBlock = blocks.at(-1);
  const lastCase = lastBlock?.cases.at(-1);
  const lastBlockToKeepInPlace = lastBlock && lastCase && !checkHasBreakOrReturn(lastCase) ? lastBlock : undefined;
  const compareBlocks = (left: CaseBlock, right: CaseBlock): number => {
    if (left === lastBlockToKeepInPlace) return 1;
    if (right === lastBlockToKeepInPlace) return -1;
    if (left.isDefaultClause) return 1;
    if (right.isDefaultClause) return -1;
    return compareNames(left.name, right.name);
  };
  const sortedBlocks = blocks.toSorted(compareBlocks);
  const blockRanges = blocks.map((block) => getBlockRange(context, block));
  const sortedTexts = sortedBlocks.map((block) => context.sourceCode.text.slice(...getBlockRange(context, block)));
  const fix = (fixer: Fixer) =>
    hasUnsortedTests
      ? []
      : blockRanges.map((range, index) => fixer.replaceTextRange(range, takeOne(sortedTexts, index)));
  for (const [index, block] of blocks.entries()) {
    const previousBlock = blocks[index - 1];
    const previousCase = previousBlock?.cases.at(-1);
    const [firstCase] = block.cases;
    if (!previousBlock || !previousCase || !firstCase) continue;
    if (sortedBlocks.indexOf(previousBlock) < sortedBlocks.indexOf(block)) continue;
    context.report({
      fix,
      message: `Expected "${block.name}" to come before "${getCaseName(context, previousCase)}".`,
      node: firstCase,
    });
  }
};
