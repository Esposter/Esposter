import type { Context, ESTree, Fixer } from "@oxlint/plugins";

import { checkHasCaseBody } from "#src/services/oxlint/sorting/rules/sortSwitchCase/checkHasCaseBody";
import { getCaseName } from "#src/services/oxlint/sorting/rules/sortSwitchCase/getCaseName";
import { getLabelRange } from "#src/services/oxlint/sorting/rules/sortSwitchCase/getLabelRange";
import { splitRuns } from "#src/services/oxlint/sorting/splitRuns";

// Reports a default that is not the last case of its run, and swaps its label with the last case's label. Only the
// Run's last case has a body, so the labels can trade places without changing which body runs
export const reportDefaultPlacement = (context: Context, cases: ESTree.SwitchCase[]): void => {
  const run = splitRuns(cases, checkHasCaseBody).find((candidate) => candidate.some((caseNode) => !caseNode.test));
  const defaultCase = run?.find((caseNode) => !caseNode.test);
  const lastCase = run?.at(-1);
  if (!defaultCase || !lastCase || lastCase === defaultCase) return;
  const defaultLabelRange = getLabelRange(context, defaultCase);
  const lastLabelRange = getLabelRange(context, lastCase);
  if (!defaultLabelRange || !lastLabelRange) return;
  const { text } = context.sourceCode;
  context.report({
    fix: (fixer: Fixer) => [
      fixer.replaceTextRange(defaultLabelRange, text.slice(...lastLabelRange)),
      fixer.replaceTextRange(lastLabelRange, text.slice(...defaultLabelRange)),
    ],
    message: `Expected "${getCaseName(context, lastCase)}" to come before "default".`,
    node: defaultCase,
  });
};
