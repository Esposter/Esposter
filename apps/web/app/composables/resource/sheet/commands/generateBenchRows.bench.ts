import type { Row } from "#shared/models/resource/sheet/datasource/Row";
import type { ToData } from "@esposter/shared";

import { createRow } from "#shared/models/resource/sheet/datasource/createRow.test";
import { BENCH_COLUMN_NAMES } from "#src/composables/resource/sheet/commands/BENCH_COLUMN_NAMES.bench";
import { describe } from "vitest";

export const generateBenchRows = (count: number, { offset = 0, uniqueValues = count } = {}): ToData<Row>[] =>
  Array.from({ length: count }, (_row, index) => {
    const key = offset + (index % uniqueValues);
    return createRow(Object.fromEntries(BENCH_COLUMN_NAMES.map((name) => [name, key])));
  });

describe.todo("generateBenchRows");
