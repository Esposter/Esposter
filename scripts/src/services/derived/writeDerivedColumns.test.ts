import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";

import { checkDerivedColumns } from "#src/services/derived/checkDerivedColumns";
import { DERIVED_COLUMNS_PATH } from "#src/services/derived/constants";
import { generateDerivedColumns } from "#src/services/derived/generateDerivedColumns";
import { readDerivedTables } from "#src/services/derived/readDerivedTables";
import { jsonDateParse } from "@esposter/shared";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

describe("writeDerivedColumns", () => {
  test("the committed derived set matches a fresh generation over the schema", () => {
    expect.hasAssertions();

    const committed: DerivedColumnEntry[] = jsonDateParse<DerivedColumnEntry[]>(
      readFileSync(DERIVED_COLUMNS_PATH, "utf8"),
    );

    expect(checkDerivedColumns(committed, generateDerivedColumns(readDerivedTables()))).toStrictEqual([]);
  });
});
