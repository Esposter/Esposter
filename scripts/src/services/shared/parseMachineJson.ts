/**
 * Parse a repo document — a package manifest, a tsconfig, a probe's machine-readable line — with NO date reviver, for a
 * caller that reads its own fields. "It carries no dates" is not the reason and never was
 * (openspec/specs/architecture/serialization/README.md): the reason is that every string in one of these is a directory
 * name, a Repo-relative path, a glob or a script body — free-form text a person chose, which is exactly what a reviver
 * guesses wrong about. A directory legitimately named like a `Z`-suffixed timestamp would arrive as a `Date` where the
 * reading code declared a string, failing a whole walk over one name. One helper for `scripts/`, so the exception lives
 * in a single place rather than being re-argued at each call site. A reviver is the caller's own, for a value a Number
 * cannot hold (a 64-bit id read from its source text, which the reviver's third argument carries).
 */
/* oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- limit: caller names the type the parsed input
   holds */
export const parseMachineJson = <TValue = unknown>(
  json: string,
  reviver?: (key: string, value: unknown, context: { source?: string }) => unknown,
): TValue =>
  // The one sanctioned plain parse for this tree; the lib's JSON.parse reviver omits the source-text argument
  /* oxlint-disable-next-line no-restricted-properties, typescript/no-unsafe-type-assertion -- runtime: the runtime
     passes third */
  JSON.parse(json, reviver as Parameters<typeof JSON.parse>[1]);
