// A row keys each cell by its column's name, and assigning to a row's `__proto__` sets its prototype rather than
// Writing a cell, so no column takes this name: the column schema refuses it and an import suffixes a header with it
export const RESERVED_COLUMN_NAME = "__proto__";
