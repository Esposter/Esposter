import type { Program } from "oxc-parser";

// The top-level variables a file binds to a string literal, by name
export const readStringConstants = (program: Program): Map<string, string> => {
  const constants = new Map<string, string>();
  for (const statement of program.body) {
    if (statement.type !== "VariableDeclaration") continue;

    for (const { id, init } of statement.declarations)
      if (id.type === "Identifier" && init?.type === "Literal" && typeof init.value === "string")
        constants.set(id.name, init.value);
  }
  return constants;
};
