import type { Rule } from "@oxlint/plugins";

import { checkIsRunBreak } from "#src/services/oxlint/sorting/rules/sortMaps/checkIsRunBreak";
import { computeEntryKey } from "#src/services/oxlint/sorting/rules/sortMaps/computeEntryKey";
import { reportElementRuns } from "#src/services/oxlint/sorting/shared/reportElementRuns";
import { withEvaluated } from "#src/services/oxlint/sorting/withEvaluated";
import { defineRule } from "@oxlint/plugins";

// The entries of `new Map([...])` by their key, the first element of each entry. Building an entry runs the expressions
// It is made of, so an entry that runs code keeps its place
const sortMaps: Rule = defineRule({
  create(context) {
    return {
      NewExpression(node) {
        if (node.callee.type !== "Identifier" || node.callee.name !== "Map") return;
        const [entries] = node.arguments;
        if (entries?.type !== "ArrayExpression" || entries.elements.length < 2) return;
        reportElementRuns(context, entries.elements, checkIsRunBreak, (entry) => ({
          ...withEvaluated(...(entry.type === "ArrayExpression" ? entry.elements : [entry])),
          name: computeEntryKey(context, entry),
          node: entry,
        }));
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortMaps;
