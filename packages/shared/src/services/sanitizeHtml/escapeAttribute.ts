import { escapeCharacters } from "#src/internal/services/sanitizeHtml/escapeCharacters";

const ESCAPED_ATTRIBUTE_CHARACTERS: Record<string, string> = { '"': "&quot;", "&": "&amp;", "<": "&lt;", ">": "&gt;" };

export const escapeAttribute: (value: string) => string = escapeCharacters(ESCAPED_ATTRIBUTE_CHARACTERS);
