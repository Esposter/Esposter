import type { LoftsRecord } from "#src/models/world/LoftsRecord";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { assert, beforeAll, describe } from "vitest";

// The reader validates a fresh copy on every call. These checks only inspect the record, so one copy serves the suite.
export const setupRegionLofts = () => {
  let record: LoftsRecord;

  beforeAll(async () => {
    const lofts = await readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "lofts", loftsRecordSchema);
    assert.exists(lofts);
    record = lofts;
  });

  return () => record;
};

describe.todo("setupRegionLofts");
