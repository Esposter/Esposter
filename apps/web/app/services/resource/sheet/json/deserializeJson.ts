import type { JsonFileSettings } from "#shared/models/resource/sheet/JsonFileSettings";

import { DataSourceType } from "#shared/models/resource/sheet/datasource/DataSourceType";
import { deserializeToDataSource } from "#src/services/resource/sheet/dataSource/deserializeToDataSource";
import { getCellText } from "#src/services/resource/sheet/json/getCellText";
import { getResult, InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { z } from "zod";

const jsonRowsSchema = z.array(z.record(z.string(), z.unknown()));

export const deserializeJson = async (file: File, _settings: JsonFileSettings) => {
  const text = await file.text();
  // Plain JSON.parse preserves an imported ISO-datetime cell as its original string instead of
  // Reviving it to a Date that String() would then stringify to a different, locale-shaped value.
  // oxlint-disable-next-line no-restricted-properties -- exception: an imported cell keeps the string it was written as
  const rows = getResult(() => jsonRowsSchema.parse(JSON.parse(text))).match(
    (jsonRows) => jsonRows,
    (error) => {
      throw new InvalidOperationError(Operation.Read, file.name, error.message);
    },
  );
  // A key first seen in a later object is a column too, so the columns are every key in first-seen order
  const sourceNames = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const bodyRows = rows.map((row) => sourceNames.map((sourceName) => getCellText(takeOne(row, sourceName))));
  return deserializeToDataSource(sourceNames, bodyRows, DataSourceType.Json, file);
};
