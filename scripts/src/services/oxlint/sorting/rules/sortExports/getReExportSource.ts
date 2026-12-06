import type { ESTree } from "@oxlint/plugins";

// The source a statement re-exports from, when it is a re-export
export const getReExportSource = (statement: ESTree.Program["body"][number]) =>
  statement.type === "ExportAllDeclaration" || statement.type === "ExportNamedDeclaration"
    ? statement.source
    : undefined;
