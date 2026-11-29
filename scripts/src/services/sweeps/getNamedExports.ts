import type { NamedExport } from "#src/models/sweeps/NamedExport";

import { NamedExportKinds } from "#src/models/sweeps/NamedExportKind";
import { checkIsNamedExportKind } from "#src/services/sweeps/checkIsNamedExportKind";

/**
 * Modifiers sit between `export` and the declaration keyword: `async` before a function, `declare` before any of them
 * in an ambient file, `abstract` before a class — and an ambient abstract class carries two of them. Line-anchored on
 * purpose: `export` inside a block is a syntax error, and a re-export (`export * from …`) names nothing of its own.
 */
const EXPORT_REGEX = new RegExp(
  `^export (?:(?:abstract|async|declare) )*(?<kind>${NamedExportKinds.join("|")}) (?<name>[\\w$]+)`,
  "gmu",
);
// Every named export a module declares at its top level, with the keyword it is declared by
export const getNamedExports = (text: string): NamedExport[] =>
  [...text.matchAll(EXPORT_REGEX)].flatMap(({ groups }) => {
    const kind = groups?.kind;
    return checkIsNamedExportKind(kind) ? [{ kind, name: groups?.name ?? "" }] : [];
  });
