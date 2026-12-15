// A table cell's `|` would end the cell early, and a line break would end its row
export const toCell = (text: string): string => text.replaceAll("|", String.raw`\|`).replaceAll(/\s*\r?\n\s*/gu, " ");
