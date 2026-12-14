import { replaceStrings } from "#shared/util/object/replaceStrings";

// Walks any JSON-shaped value and maps every string leaf through `replace`, leaving structure and
// Non-string leaves untouched. Token substitution, id-to-alias rewriting and blob-url re-signing are all
// String-leaf edits, so they share this one walk rather than each re-implementing the recursion.
//
// Walking is also what keeps a leaf's text raw: a caller that instead serializes the value and rewrites the
// Serialized form hands its matcher the serializer's escaping on top of the content's own
// ([content token rewriting](openspec/specs/architecture/content-token-rewriting/design.md)). The traversal reproduces
// What a `JSON.stringify` -> `jsonDateParse` round trip produced, so it is a drop-in for one: own enumerable entries
// Only, `undefined` values dropped, and Dates kept as Dates (the round trip revived them from their ISO form)
export const deepReplaceStrings = <TValue>(value: TValue, replace: (value: string) => string): TValue =>
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the walk returns the value's own shape with
     each string leaf replaced, which TypeScript cannot state for a generic value rebuilt through unknown */
  replaceStrings(value, replace) as TValue;
