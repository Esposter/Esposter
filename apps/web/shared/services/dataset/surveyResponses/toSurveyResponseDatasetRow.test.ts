import type { DatasetColumn } from "#shared/models/dataset/DatasetColumn";
import type { SurveyResponseInResource } from "@esposter/db-schema";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { toSurveyResponseDatasetRow } from "#shared/services/dataset/surveyResponses/toSurveyResponseDatasetRow";
import { describe, expect, test } from "vitest";

describe(toSurveyResponseDatasetRow, () => {
  test("writes a skipped answer as null, never as a prototype member of the model", () => {
    expect.hasAssertions();

    const columns: DatasetColumn[] = [
      { name: "__proto__", type: ColumnType.String },
      { name: "constructor", type: ColumnType.String },
    ];
    const model = {} as SurveyResponseInResource["model"];

    expect(Object.entries(toSurveyResponseDatasetRow(columns, model))).toStrictEqual([
      ["__proto__", null],
      ["constructor", null],
    ]);
  });
});
