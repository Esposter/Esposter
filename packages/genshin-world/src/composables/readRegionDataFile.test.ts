import type { RegionId } from "#src/models/shared/RegionId";
import type { RegionData } from "#src/models/world/RegionData";

import { regionDataSchema } from "#src/models/world/RegionData";
import { jsonDateParse } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe } from "vitest";

// A region's data file as the repository holds it under `data/regions`, parsed the way the app's read parses it
export const readRegionDataFile = async (regionId: RegionId): Promise<RegionData> =>
  regionDataSchema.parse(
    jsonDateParse(await readFile(join(import.meta.dirname, "../data/regions", `${regionId}.json`), "utf8")),
  );

describe.todo("readRegionDataFile");
