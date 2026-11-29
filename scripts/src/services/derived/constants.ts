import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { join } from "node:path";

// The committed set every later change reads. It sits beside db-schema's generated registries but outside `src`, since
// The registry generator clears `src/generated` on each run
export const DERIVED_COLUMNS_PATH: string = join(
  REPOSITORY_ROOT,
  "packages",
  "db-schema",
  "generated",
  "derived",
  "derivedColumns.json",
);
