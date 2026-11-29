import type { SheetResource } from "#shared/models/resource/sheet/SheetResource";

import { CsvDelimiter } from "#shared/models/resource/sheet/csv/CsvDelimiter";
import { DataSourceType } from "#shared/models/resource/sheet/datasource/DataSourceType";
import { describe } from "vitest";

// The audience column every funnel fixture keys recipients on
export const AUDIENCE_KEY_COLUMN = "keyColumn";
// The settings of a sheet read as comma-separated CSV
export const CSV_SHEET_SETTINGS = {
  configuration: { delimiter: CsvDelimiter.Comma },
  type: DataSourceType.Csv,
} satisfies SheetResource["settings"];

describe.todo("constants");
