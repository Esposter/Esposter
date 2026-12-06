import type { Context, ESTree } from "@oxlint/plugins";

import { computeArrayElements } from "#src/services/oxlint/sorting/reportArrayLiteral/computeArrayElements";
import { reportElementRuns } from "#src/services/oxlint/sorting/shared/reportElementRuns";
import { withEvaluated } from "#src/services/oxlint/sorting/withEvaluated";

// Sorts the elements of an array literal or of `new Array(...)`, one run at a time: a spread element ends a run, and a
// Hole is skipped. A literal sorts by its value, anything else by its source text. The elements are evaluated where
// They sit when `evaluatesElements` is set, so an impure one keeps its place
export const reportArrayLiteral = (
  context: Context,
  node: ESTree.ArrayExpression | ESTree.NewExpression,
  evaluatesElements: boolean,
): void => {
  const elements = computeArrayElements(node);
  if (elements === undefined || elements.length < 2) return;
  reportElementRuns(
    context,
    elements,
    (element) => element?.type === "SpreadElement",
    (element) => ({
      ...withEvaluated(evaluatesElements ? element : undefined),
      name: element.type === "Literal" ? String(element.value) : context.sourceCode.getText(element),
      node: element,
    }),
  );
};
