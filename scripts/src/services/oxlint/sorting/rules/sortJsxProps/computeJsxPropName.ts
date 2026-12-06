import type { Context, ESTree } from "@oxlint/plugins";

export const computeJsxPropName = (context: Context, attribute: ESTree.JSXAttribute): string =>
  attribute.name.type === "JSXNamespacedName"
    ? `${attribute.name.namespace.name}:${attribute.name.name.name}`
    : context.sourceCode.getText(attribute.name);
