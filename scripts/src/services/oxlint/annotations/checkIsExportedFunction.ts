import type { ESTree } from "@oxlint/plugins";

// Whether a function is part of what its file exports, which is where `isolatedDeclarations` reads its parameters: a
// Function declaration or expression the file exports or defaults, one assigned to an exported `const`, a method of a
// Class, or a method of an object an exported `const` holds. A function inside another function is the body's own.
export const checkIsExportedFunction = (fn: ESTree.Node): boolean => {
  let current = fn;
  for (;;) {
    const { parent } = current;
    if (!parent) return false;
    if (parent.type === "ExportNamedDeclaration" || parent.type === "ExportDefaultDeclaration") return true;
    if (parent.type === "MethodDefinition") return true;
    if (parent.type === "VariableDeclarator") return parent.parent?.parent?.type === "ExportNamedDeclaration";
    if (parent.type !== "Property" && parent.type !== "ObjectExpression") return false;
    current = parent;
  }
};
