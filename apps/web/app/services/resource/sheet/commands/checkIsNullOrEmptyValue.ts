import type { ColumnValue } from "#shared/models/resource/sheet/column/ColumnValue";

/* oxlint-disable-next-line selector-ban/no-restricted-syntax -- 0 and false are cell values, so "" is compared apart
   from them, and a cell keeps text typed in it, as a spreadsheet does */
export const checkIsNullOrEmptyValue = (value: ColumnValue) => value === null || value === "";
