import type { ExportDefaultDeclarationKind, ObjectExpression, Program } from "oxc-parser";

import { DEFINE_CONFIG_FUNCTION } from "#src/services/sweeps/directives/constants";
import { readVariableInit } from "#src/services/sweeps/directives/readVariableInit";

// The object a configuration exports: a literal, the argument of `defineConfig(...)`, or the object a variable names
export const readConfigObject = (
  program: Program,
  expression: ExportDefaultDeclarationKind,
): ObjectExpression | undefined => {
  if (expression.type === "ObjectExpression") return expression;
  if (expression.type === "TSAsExpression" || expression.type === "TSSatisfiesExpression")
    return readConfigObject(program, expression.expression);
  if (expression.type === "Identifier") {
    const init = readVariableInit(program, expression.name);
    return init === undefined ? undefined : readConfigObject(program, init);
  }
  if (
    expression.type === "CallExpression" &&
    expression.callee.type === "Identifier" &&
    expression.callee.name === DEFINE_CONFIG_FUNCTION
  ) {
    const [argument] = expression.arguments;
    return argument?.type === "ObjectExpression" ? argument : undefined;
  }
  return undefined;
};
