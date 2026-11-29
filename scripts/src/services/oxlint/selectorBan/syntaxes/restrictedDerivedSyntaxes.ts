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

// The object a drizzle `.set(...)` takes, and an upsert's `set` under `onConflictDoUpdate`, where a derived key is set
const SET_OBJECT = `:matches(CallExpression[callee.property.name='set'][arguments.length=1] > ObjectExpression, CallExpression[callee.property.name='onConflictDoUpdate'] > ObjectExpression > Property[key.name='set'] > ObjectExpression)`;

// A derived key set in either object is a write that bypasses the trigger, so it is refused wherever it is written.
// A quoted key is refused as an identifier is, and a Map's two-argument `set` is not matched.
// The server never needs that write: its helpers are the migration's triggers, which lint does not scan.
export const RESTRICTED_DERIVED_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "A derived count is moved by the trigger on the row that changes it, never set by hand — write the row and let the database move the count (see openspec/specs/architecture/derived-fields/design.md).",
      selector: `${SET_OBJECT} > Property:matches([key.name=${GUARDED_KEY_PATTERN}], [key.value=${GUARDED_KEY_PATTERN}])`,
    },
  ],
  files: SCRIPT_FILES,
};
