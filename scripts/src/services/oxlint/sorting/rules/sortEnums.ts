import type { Context, Rule } from "@oxlint/plugins";

import { buildSortingNode } from "#src/services/oxlint/sorting/buildSortingNode";
import { compareNumericOrName } from "#src/services/oxlint/sorting/compareNumericOrName";
import { computeExpressionNumberValue } from "#src/services/oxlint/sorting/computeExpressionNumberValue";
import { computeSortingDependencies } from "#src/services/oxlint/sorting/computeSortingDependencies";
import { getOxlintDisabledLines } from "#src/services/oxlint/sorting/getOxlintDisabledLines";
import { reportSortingPartitions } from "#src/services/oxlint/sorting/reportSortingPartitions";
import { computeMemberAccessNames } from "#src/services/oxlint/sorting/rules/sortEnums/computeMemberAccessNames";
import { takeOne } from "@esposter/shared";
import { defineRule } from "@oxlint/plugins";

// An enum whose every member has an initializer, sorted by its numeric values when every one of them is a number, and
// By name otherwise. A member may read another member, which then sorts after it
const sortEnums: Rule = defineRule({
  create(context: Context) {
    const { sourceCode } = context;
    const disabledLines = getOxlintDisabledLines(context);
    return {
      TSEnumDeclaration(node) {
        const members = node.body.members;
        if (members.length < 2 || members.some(({ initializer }) => !initializer)) return;
        const enumName = node.id.name;
        const membersWithValues = members.map((member) => ({
          member,
          numericValue: member.initializer ? computeExpressionNumberValue(member.initializer) : undefined,
        }));
        const isNumericEnum = membersWithValues.every(({ numericValue }) => numericValue !== undefined);
        const sortingNodes = membersWithValues.map(({ member, numericValue }) =>
          buildSortingNode(member.id.type === "Literal" ? member.id.value : sourceCode.getText(member.id), member, {
            evaluated: [member.initializer],
            isOxlintDisabled: disabledLines.has(member.loc.start.line),
            value: numericValue?.toString() ?? "",
          }),
        );
        const partition = takeOne(
          computeSortingDependencies(context, [sortingNodes], {
            ignoreDeferredFunctions: false,
            memberNames: (referencingNode, identifier) =>
              identifier.name === enumName ? computeMemberAccessNames(identifier, referencingNode) : [],
          }),
        );
        reportSortingPartitions(context, [partition], compareNumericOrName(isNumericEnum), {
          isSafetySemicolonNeeded: false,
        });
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortEnums;
