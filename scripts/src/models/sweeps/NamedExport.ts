import type { NamedExportKind } from "#src/models/sweeps/NamedExportKind";

export interface NamedExport {
  kind: NamedExportKind;
  name: string;
}
