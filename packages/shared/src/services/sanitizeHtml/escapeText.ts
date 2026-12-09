import { escapeCharacters } from "#src/internal/services/sanitizeHtml/escapeCharacters";

const ESCAPED_TEXT_CHARACTERS: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };

export const escapeText: (value: string) => string = escapeCharacters(ESCAPED_TEXT_CHARACTERS);
