// The keyword a top-level export is declared by, as the export scan reads it
export const NamedExportKind = {
  Class: "class",
  Const: "const",
  Enum: "enum",
  Function: "function",
  Interface: "interface",
  Let: "let",
  Type: "type",
} as const;
export type NamedExportKind = (typeof NamedExportKind)[keyof typeof NamedExportKind];
// Widened to strings, so a keyword the scan reads off the text can be looked up in the set
export const NamedExportKinds: readonly string[] = Object.values(NamedExportKind);
