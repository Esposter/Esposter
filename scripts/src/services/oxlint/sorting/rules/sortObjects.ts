import type { ESTree, Rule } from "@oxlint/plugins";

import { checkHasPropertyDependencies } from "#src/services/oxlint/sorting/checkHasPropertyDependencies";
import { checkIsNumericValueSet } from "#src/services/oxlint/sorting/checkIsNumericValueSet";
import { computeSortingDependencies } from "#src/services/oxlint/sorting/computeSortingDependencies";
import { getOxlintDisabledLines } from "#src/services/oxlint/sorting/getOxlintDisabledLines";
import { reportSortingPartitions } from "#src/services/oxlint/sorting/reportSortingPartitions";
import { computeComparator } from "#src/services/oxlint/sorting/rules/sortObjects/computeComparator";
import { partitionProperties } from "#src/services/oxlint/sorting/rules/sortObjects/partitionProperties";
import { defineRule } from "@oxlint/plugins";

// Every object literal and pattern, its members sorted by the comparer computeComparator picks for it
const sortObjects: Rule = defineRule({
  create(context) {
    const { sourceCode } = context;
    const disabledLines = getOxlintDisabledLines(context);
    const checkObject = (node: ESTree.ObjectExpression | ESTree.ObjectPattern): void => {
      if (node.properties.length < 2) return;
      const isNumericSet = node.type === "ObjectExpression" && checkIsNumericValueSet(node);
      const partitions = partitionProperties(node, sourceCode, disabledLines, isNumericSet);
      const partitionsWithDependencies =
        node.type === "ObjectPattern" && checkHasPropertyDependencies(node)
          ? computeSortingDependencies(context, partitions, { ignoreDeferredFunctions: true })
          : partitions;
      reportSortingPartitions(context, partitionsWithDependencies, computeComparator(node, sourceCode, isNumericSet), {
        isSafetySemicolonNeeded: false,
      });
    };
    return { ObjectExpression: checkObject, ObjectPattern: checkObject };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortObjects;
