import type { ESTree } from "@oxlint/plugins";

import { SIGN_OPERATORS } from "#src/services/oxlint/annotations/constants";

// Whether the compiler's `isolatedDeclarations` demands an annotation on an exported declaration holding this
// Initializer, because it cannot type the value from the declaration alone. A literal it reads directly, and so is a
// Signed one; a regular expression, a call, `!x`, `typeof x`, a global such as `Infinity` and an operator's result it
// Does not. A template with a substitution is typed as `string` where the position widens, in a `let`, a parameter or
// A mutable property, and asked for only where it stays a literal type: a `const`
export const checkIsDemandedInitializer = (initializer: ESTree.Expression, isConstant: boolean): boolean => {
  if (initializer.type === "TemplateLiteral") return initializer.expressions.length > 0 && isConstant;
  if (initializer.type === "Literal") return "regex" in initializer;
  if (initializer.type === "UnaryExpression")
    return !(SIGN_OPERATORS.has(initializer.operator) && initializer.argument.type === "Literal");
  if (initializer.type === "Identifier") return initializer.name !== "undefined";
  return true;
};
