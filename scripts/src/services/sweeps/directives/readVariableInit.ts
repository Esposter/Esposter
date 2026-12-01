import type { Expression, Program } from "oxc-parser";

// The initialiser of the top-level variable a name is declared as, or undefined when no such variable declares one
export const readVariableInit = (program: Program, name: string): Expression | undefined => {
  for (const statement of program.body) {
    if (statement.type !== "VariableDeclaration") continue;

    for (const declarator of statement.declarations)
      if (declarator.id.type === "Identifier" && declarator.id.name === name) return declarator.init ?? undefined;
  }
  return undefined;
};
