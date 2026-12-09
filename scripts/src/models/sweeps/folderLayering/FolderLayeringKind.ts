// The kind a source file is, read off its top-level exports the way the layer-placement rule sorts them
export const FolderLayeringKind = {
  Component: "component",
  Composable: "composable",
  Constants: "constants",
  Model: "model",
  Other: "other",
  Schema: "schema",
  Service: "service",
  Store: "store",
} as const;
export type FolderLayeringKind = (typeof FolderLayeringKind)[keyof typeof FolderLayeringKind];
