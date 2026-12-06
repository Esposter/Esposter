import type { Context, ESTree } from "@oxlint/plugins";

export const computeHeritageName = (context: Context, expression: ESTree.Node): string => {
  if ("property" in expression) return computeHeritageName(context, expression.property);
  else return expression.type === "Identifier" ? expression.name : context.sourceCode.getText(expression);
};
