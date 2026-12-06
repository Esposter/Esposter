import type { SortingNode } from "#src/models/oxlint/sorting/SortingNode";
import type { Context, ESTree } from "@oxlint/plugins";

import { buildSortingNode } from "#src/services/oxlint/sorting/buildSortingNode";
import { computeDeclarationName } from "#src/services/oxlint/sorting/computeDeclarationName";
import { computeDependencyNames } from "#src/services/oxlint/sorting/computeDependencyNames";
import { computeExpressionNumberValue } from "#src/services/oxlint/sorting/computeExpressionNumberValue";
import { computePatternEvaluated } from "#src/services/oxlint/sorting/computePatternEvaluated";
import { partitionAtBoundaries } from "#src/services/oxlint/sorting/reportSortingPartitions/partitionAtBoundaries";

// A spread or rest element splits the members, each run of properties sorted on its own
export const partitionProperties = (
  node: ESTree.ObjectExpression | ESTree.ObjectPattern,
  sourceCode: Context["sourceCode"],
  disabledLines: Set<number>,
  isNumericSet: boolean,
): SortingNode[][] =>
  partitionAtBoundaries(
    [...node.properties],
    (property): property is ESTree.BindingProperty | ESTree.ObjectProperty => property.type === "Property",
    (property) => {
      const name = computeDeclarationName(property, sourceCode);
      // A computed key runs as the property is built, and a value runs with it, or for a pattern the defaults it reads
      return buildSortingNode(name, property, {
        ...(node.type === "ObjectPattern"
          ? { dependencyNames: [...new Set(computeDependencyNames(property.value))] }
          : {}),
        evaluated: [
          ...(property.computed ? [property.key] : []),
          ...(node.type === "ObjectPattern" ? computePatternEvaluated(property.value) : [property.value]),
        ],
        isOxlintDisabled: disabledLines.has(property.loc.start.line),
        value: isNumericSet ? (computeExpressionNumberValue(property.value)?.toString() ?? "") : "",
      });
    },
  );
