// Every cell padded to the width of its column, a column as wide as its widest cell, the columns the first row has.
// A cell beyond those columns and a cell of a shorter row are left as they are, so the caller joins the cells with its
// Own separator
export const padColumns = (rows: readonly (readonly string[])[]): string[][] => {
  const [first = []] = rows;
  const widths = first.map((_cell, index) => Math.max(...rows.map((row) => row[index]?.length ?? 0)));

  return rows.map((row) => row.map((cell, index) => cell.padEnd(widths[index] ?? 0)));
};
