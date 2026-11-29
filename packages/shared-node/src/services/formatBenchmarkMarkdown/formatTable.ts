import { takeOne } from "@esposter/shared";

const HEADER = ["task", "vs base", "mean (ms)", "±rme", "p99 (ms)", "samples"];
// Render a group's header + rows as a column-aligned GFM table. We pad here so the generated .bench.md is
// Already in oxfmt's canonical table shape — otherwise `format:check` flags every freshly benched file and
// The commit would need a separate format pass. Widths count by JS string length, which matches oxfmt's
// Display width because the only non-ASCII glyphs we emit (×, ±, em dash) are each a single UTF-16 unit.
export const formatTable = (rows: string[][]): string[] => {
  const widths = rows.reduce<number[]>(
    (accumulator, row) => accumulator.map((width, index) => Math.max(width, takeOne(row, index).length)),
    HEADER.map((header) => header.length),
  );
  const formatRow = (cells: string[]): string =>
    `| ${cells.map((cell, index) => cell.padEnd(takeOne(widths, index))).join(" | ")} |`;
  return [
    formatRow(HEADER),
    `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
    ...rows.map((row) => formatRow(row)),
  ];
};
