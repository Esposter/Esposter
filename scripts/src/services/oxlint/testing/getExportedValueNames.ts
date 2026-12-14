import type { ESTree } from "@oxlint/plugins";

import { getBoundNames } from "#src/services/oxlint/shared/getBoundNames";

const getDeclarationNames = (declaration: ESTree.Declaration): string[] => {
  if (declaration.type === "VariableDeclaration")
    return declaration.declarations.flatMap(({ id }) => getBoundNames(id));
  if (
    declaration.type === "FunctionDeclaration" ||
    declaration.type === "ClassDeclaration" ||
    declaration.type === "TSEnumDeclaration"
  )
    return declaration.id ? [declaration.id.name] : [];
  return [];
};
// The value names a top-level statement exports. A type-only export names no value, so a type or interface
// Declaration and an `export type { … }` specifier are skipped. A default export is named `default`
export const getExportedValueNames = (statement: ESTree.Program["body"][number]): string[] => {
  if (statement.type === "ExportDefaultDeclaration") return ["default"];
  if (statement.type !== "ExportNamedDeclaration" || statement.exportKind === "type") return [];
  if (statement.declaration) return getDeclarationNames(statement.declaration);
  return statement.specifiers
    .filter(({ exportKind }) => exportKind !== "type")
    .map(({ exported }) => (exported.type === "Literal" ? exported.value : exported.name));
};
