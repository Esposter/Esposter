import type { Context, ESTree } from "@oxlint/plugins";

// A case label by its literal value, `default` for the default, and by its source text otherwise
export const getCaseName = (context: Context, caseNode: ESTree.SwitchCase): string => {
  if (!caseNode.test) return "default";
  else if (caseNode.test.type === "Literal") return String(caseNode.test.value);
  else return context.sourceCode.getText(caseNode.test);
};
