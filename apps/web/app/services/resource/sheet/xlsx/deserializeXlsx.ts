import type { XlsxFileSettings } from "#shared/models/resource/sheet/XlsxFileSettings";

import { DataSourceType } from "#shared/models/resource/sheet/datasource/DataSourceType";
import { deserializeToDataSource } from "#src/services/resource/sheet/dataSource/deserializeToDataSource";
import { getSourceColumnName } from "#src/services/resource/sheet/dataSource/getSourceColumnName";
import { getCellText } from "#src/services/resource/sheet/xlsx/getCellText";

export const deserializeXlsx = async (file: File, settings: XlsxFileSettings) => {
  /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- exception: the command bar reaches this codec on
     every resource page, so the workbook parser is fetched only when an xlsx is read */
  const { readSheet } = await import("read-excel-file/browser");
  const cellRows = await readSheet(file, settings.configuration.sheetIndex + 1);
  const [headerCells, ...bodyCells] = cellRows;
  const sourceNames = headerCells
    ? headerCells.map((cell, index) => getSourceColumnName(getCellText(cell), index))
    : [];
  const bodyRows = bodyCells.map((row) => row.map((cell) => getCellText(cell)));
  return deserializeToDataSource(sourceNames, bodyRows, DataSourceType.Xlsx, file);
};
