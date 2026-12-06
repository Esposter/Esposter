import type { SortingNode } from "#src/models/oxlint/sorting/SortingNode";
import type { Context, ESTree } from "@oxlint/plugins";

import { checkIsUnsortedObject } from "#src/services/oxlint/sorting/checkIsUnsortedObject";
import { compareNames } from "#src/services/oxlint/sorting/compareNames";
import { compareNumericOrName } from "#src/services/oxlint/sorting/compareNumericOrName";

// A numeric set sorts by value, an object written to keep its order compares equal throughout, and anything else by
// Name
export const computeComparator = (
  node: ESTree.ObjectExpression | ESTree.ObjectPattern,
  sourceCode: Context["sourceCode"],
  isNumericSet: boolean,
): ((left: SortingNode, right: SortingNode) => number) => {
  if (isNumericSet) return compareNumericOrName(true);
  if (checkIsUnsortedObject(node, sourceCode)) return () => 0;
  return (left, right) => compareNames(left.name, right.name);
};
