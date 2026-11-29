import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { SCRIPT_FILES, TEST_FILE_PATTERNS } from "#src/services/oxlint/selectorBan/constants";
import derivedColumns from "@esposter/db-schema/derived-columns" with { type: "json" };

interface DerivedColumnEntry {
  kind: string;
  name: string;
  reduction?: string;
}

// The counts, the ranking and the counters and assigned values the database maintains, read from the generated set so
// The list is the set's own. A count is moved by the row that changes it, and a counter or an assigned value is written
// Through its helper, so a `.set` naming one of them writes it by hand
const DERIVED_COLUMNS: DerivedColumnEntry[] = derivedColumns;
const GUARDED_KEYS = [
  ...new Set(
    DERIVED_COLUMNS.filter(
      ({ kind, reduction }) =>
        (kind === "Aggregate" && reduction !== "Max") ||
        kind === "Assigned" ||
        kind === "Counter" ||
        kind === "Function",
    ).map(({ name }) => name),
  ),
];
const GUARDED_KEY_PATTERN = `/^(${GUARDED_KEYS.join("|")})$/`;

// The object a drizzle `.set(...)` takes, and an upsert's `set` under `onConflictDoUpdate`, where a derived key is set
const SET_OBJECT = `:matches(CallExpression[callee.property.name='set'][arguments.length=1] > ObjectExpression, CallExpression[callee.property.name='onConflictDoUpdate'] > ObjectExpression > Property[key.name='set'] > ObjectExpression)`;

// A derived key set in either object is a write that bypasses the trigger, so it is refused wherever it is written.
// A quoted key is refused as an identifier is, and a Map's two-argument `set` is not matched.
// The server never needs that write: a count is moved by its trigger, and a counter or an assigned value by its
// Helper, which writes a computed key the selector does not read.
export const RESTRICTED_DERIVED_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "A derived column is never set by hand: a count is moved by the trigger on the row that changes it, and a counter or an assigned value is written through its helper (see openspec/specs/architecture/derived-fields/design.md).",
      selector: `${SET_OBJECT} > Property:matches([key.name=${GUARDED_KEY_PATTERN}], [key.value=${GUARDED_KEY_PATTERN}])`,
    },
  ],
  // A test starts a fixture's counter or assigned value at the value it needs, which is state the test begins from,
  // Not a write production makes, so the rule holds the production writes alone, as the constant and focus rules do
  excludeFiles: TEST_FILE_PATTERNS,
  files: SCRIPT_FILES,
};
