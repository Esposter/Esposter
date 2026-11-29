import type { NamedExportKind } from "#src/models/sweeps/NamedExportKind";

import { NamedExportKinds } from "#src/models/sweeps/NamedExportKind";

// Whether a keyword the scan read is one a top-level export is declared by
export const checkIsNamedExportKind = (value: unknown): value is NamedExportKind =>
  typeof value === "string" && NamedExportKinds.includes(value);
