import type { ESTree } from "@oxlint/plugins";

import { checkIsGlobalCall } from "#src/services/oxlint/annotations/checkIsGlobalCall";
import { NUMBER_VALUE_NAMES, REGEXP_TYPE_NAME, SIGN_OPERATORS } from "#src/services/oxlint/annotations/constants";

// Whether an annotation naming `typeName` repeats what the initializer's own form already says, which is the table
// The stock rule reads: a literal, or the global that makes one value of the type, with a sign in front of a number
// Or bigint
export const checkIsInferrableInitializer = (typeName: string, initializer: ESTree.Expression): boolean => {
  if (
    initializer.type === "UnaryExpression" &&
    SIGN_OPERATORS.has(initializer.operator) &&
    (typeName === "number" || typeName === "bigint")
  )
    return checkIsInferrableInitializer(typeName, initializer.argument);
  if (typeName === "bigint")
    return (
      (initializer.type === "Literal" && typeof initializer.value === "bigint") ||
      checkIsGlobalCall(initializer, "BigInt")
    );
  if (typeName === "boolean")
    return (
      (initializer.type === "Literal" && typeof initializer.value === "boolean") ||
      (initializer.type === "UnaryExpression" && initializer.operator === "!") ||
      checkIsGlobalCall(initializer, "Boolean")
    );
  if (typeName === "null")
    return initializer.type === "Literal" && initializer.value === null && !("regex" in initializer);
  if (typeName === "number")
    return (
      (initializer.type === "Literal" && typeof initializer.value === "number") ||
      (initializer.type === "Identifier" && NUMBER_VALUE_NAMES.has(initializer.name)) ||
      checkIsGlobalCall(initializer, "Number")
    );
  if (typeName === REGEXP_TYPE_NAME)
    return (
      (initializer.type === "Literal" && "regex" in initializer) ||
      checkIsGlobalCall(initializer, REGEXP_TYPE_NAME, true)
    );
  if (typeName === "string")
    return (
      (initializer.type === "Literal" && typeof initializer.value === "string") ||
      initializer.type === "TemplateLiteral" ||
      checkIsGlobalCall(initializer, "String")
    );
  if (typeName === "symbol") return checkIsGlobalCall(initializer, "Symbol");
  if (typeName === "undefined")
    return (
      (initializer.type === "Identifier" && initializer.name === "undefined") ||
      (initializer.type === "UnaryExpression" && initializer.operator === "void")
    );
  return false;
};
