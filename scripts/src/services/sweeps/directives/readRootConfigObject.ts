import type { ObjectExpression, Program } from "oxc-parser";

import { readConfigObject } from "#src/services/sweeps/directives/readConfigObject";

// The object a configuration file exports as its default
export const readRootConfigObject = (program: Program): ObjectExpression | undefined => {
  for (const statement of program.body)
    if (statement.type === "ExportDefaultDeclaration") return readConfigObject(program, statement.declaration);
  return undefined;
};
