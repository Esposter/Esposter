import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { SCRIPT_FILES } from "#src/services/oxlint/selectorBan/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface DerivedColumnEntry {
  kind: string;
  name: string;
  reduction?: string;
}

// The counts and the ranking the database maintains by a trigger or a generated column, read from the generated set so
// The list is the set's own. A count is moved by the row that changes it, so a `.set` naming one moves it by hand
const DERIVED_COLUMNS_PATH = join(REPOSITORY_ROOT, "packages/db-schema/generated/derived/derivedColumns.json");
const GUARDED_KEYS = [
  ...new Set(
    parseMachineJson<DerivedColumnEntry[]>(readFileSync(DERIVED_COLUMNS_PATH, "utf8"))
      .filter(({ kind, reduction }) => (kind === "Aggregate" && reduction !== "Max") || kind === "Function")
      .map(({ name }) => name),
  ),
];
const GUARDED_KEY_PATTERN = `/^(${GUARDED_KEYS.join("|")})$/`;

// A derived key set in an object literal passed to `.set(...)` is a write that bypasses the trigger, so it is refused
// Wherever it is written. Nothing in the server needs the write: the helpers that maintain these keys are the triggers
// The migration writes, which are SQL and are not scanned here
export const RESTRICTED_DERIVED_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "A derived count is moved by the trigger on the row that changes it, never set by hand — write the row and let the database move the count (see openspec/specs/architecture/derived-fields/design.md).",
      selector: `CallExpression[callee.property.name='set'] > ObjectExpression > Property[key.name=${GUARDED_KEY_PATTERN}]`,
    },
  ],
  files: SCRIPT_FILES,
};
