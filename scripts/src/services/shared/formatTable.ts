import { padColumns, takeOne } from "@esposter/shared";

const COLUMN_GAP = "  ";
// Rows as aligned text, each column as wide as its widest cell, the header row first and underlined
export const formatTable = (header: readonly string[], rows: readonly (readonly string[])[]): string[] => {
  const padded = padColumns([header, ...rows]);
  const paddedHeader = takeOne(padded, 0);
  const formatRow = (cells: readonly string[]) => cells.join(COLUMN_GAP).trimEnd();
  const rule = paddedHeader.map((cell) => "-".repeat(cell.length)).join(COLUMN_GAP);
  return [formatRow(paddedHeader), rule, ...padded.slice(1).map((row) => formatRow(row))];
};
