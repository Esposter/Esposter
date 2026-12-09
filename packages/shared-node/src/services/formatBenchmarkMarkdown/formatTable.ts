import { padColumns, takeOne } from "@esposter/shared";

const HEADER = ["task", "vs base", "mean (ms)", "±rme", "p99 (ms)", "samples"];
const formatRow = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;
// Render a group's header + rows as a column-aligned GFM table. We pad here so the generated .bench.md is
// Already in oxfmt's canonical table shape — otherwise `format:check` flags every freshly benched file and
// The commit would need a separate format pass. Widths count by JS string length, which matches oxfmt's
// Display width because the only non-ASCII glyphs we emit (×, ±, em dash) are each a single UTF-16 unit.
export const formatTable = (rows: string[][]): string[] => {
  const padded = padColumns([HEADER, ...rows]);
  const paddedHeader = takeOne(padded, 0);
  return [
    formatRow(paddedHeader),
    `| ${paddedHeader.map((cell) => "-".repeat(cell.length)).join(" | ")} |`,
    ...padded.slice(1).map((row) => formatRow(row)),
  ];
};
