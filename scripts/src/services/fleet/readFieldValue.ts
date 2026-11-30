import { unquote } from "#src/services/fleet/unquote";

const SEQUENCE_REGEX = /^\[(?<items>.*)\]$/u;
// An item is a run of characters that are not a comma, and a quoted run may open only at an item's start, so an
// Apostrophe inside a bare item stays an ordinary character
const SEQUENCE_ITEM_REGEX = /(?:(?<=(?:^|,)\s*)(?:"[^"]*"|'[^']*')|[^,])+/gu;
// A field is a flow sequence of strings (`[a, "b"]`) or one string, quoted or bare.
// A sequence field given as a bare string fails the schema.
// So a mistyped field is loud rather than silently empty.
export const readFieldValue = (value: string): string | string[] => {
  const items = SEQUENCE_REGEX.exec(value)?.groups?.items;
  return items === undefined
    ? unquote(value.trim())
    : (items.match(SEQUENCE_ITEM_REGEX) ?? [])
        .map((item) => unquote(item.trim()))
        /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- a list item the record writes, empty between
           separators */
        .filter((item) => item !== "");
};
