import type { CityAreaFile } from "#src/models/genshinAssets/world/CityAreaFile";
import type { extractCityAreas as baseExtractCityAreas } from "#src/services/genshinAssets/world/extractCityAreas";
import type { readCityAreaCandidates as baseReadCityAreaCandidates } from "#src/services/genshinAssets/world/readCityAreaCandidates";

import { buildCityAreas } from "#src/services/genshinAssets/world/buildCityAreas";
import { checkIsVouchedBy } from "#src/services/provenance/checkIsVouchedBy";
import { readFileProvenance } from "#src/services/provenance/readFileProvenance";
import { writeStampedFiles } from "#src/services/provenance/writeStampedFiles";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { writeJsonFile } from "#src/services/shared/writeJsonFile";
import { rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The city areas file and the tool the stamp hashes are temporary ones, so no file of the repository's parity folder is
// Read or written, and a machine with no install, CI's, stamps the same
const { ANIMESTUDIO_TOOL_PATH, CITY_AREA_FILE_PATH } = await vi.hoisted(async () => {
  const { mkdtempSync: makeDirectory } = await import("node:fs");
  const { tmpdir: temporaryDirectory } = await import("node:os");
  const { join: joinPath } = await import("node:path");
  const { TEST_FILENAME: testFilename } = await import("#src/services/shared/fixtureConstants.test");
  const directory = makeDirectory(joinPath(temporaryDirectory(), testFilename));
  return {
    ANIMESTUDIO_TOOL_PATH: joinPath(directory, "AnimeStudio.CLI"),
    CITY_AREA_FILE_PATH: joinPath(directory, "city-areas.json"),
  };
});

const { extractCityAreas, readCityAreaCandidates, readGameVersion } = vi.hoisted(() => ({
  extractCityAreas: vi.fn<typeof baseExtractCityAreas>(),
  readCityAreaCandidates: vi.fn<typeof baseReadCityAreaCandidates>(),
  readGameVersion: vi.fn<() => Promise<string>>(),
}));

vi.mock(import("#src/services/genshinAssets/shared/constants"), async (importOriginal) => ({
  ...(await importOriginal()),
  ANIMESTUDIO_TOOL: { name: "AnimeStudio", path: ANIMESTUDIO_TOOL_PATH },
}));
vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion }));
vi.mock(import("#src/services/genshinAssets/world/constants"), async (importOriginal) => ({
  ...(await importOriginal()),
  CITY_AREA_FILE_PATH,
}));
// The extraction runs AnimeStudio over the install, which these tests do not run
vi.mock(import("#src/services/genshinAssets/world/extractCityAreas"), () => ({ extractCityAreas }));
vi.mock(import("#src/services/genshinAssets/world/readCityAreaCandidates"), () => ({ readCityAreaCandidates }));

describe(buildCityAreas, () => {
  const INSTALL_VERSION = "a";
  const CACHED: CityAreaFile = { areas: [], candidateCount: 0, gameVersion: INSTALL_VERSION };

  beforeEach(() => {
    vi.clearAllMocks();
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    readCityAreaCandidates.mockResolvedValue([]);
    extractCityAreas.mockResolvedValue([]);
  });

  afterEach(() => {
    rmSync(dirname(CITY_AREA_FILE_PATH), { force: true, recursive: true });
  });

  test("a cached file no stamp vouches for is extracted again and stamped", async () => {
    expect.hasAssertions();

    writeJsonFile(CITY_AREA_FILE_PATH, CACHED);
    writeFileSync(ANIMESTUDIO_TOOL_PATH, "");

    await expect(buildCityAreas()).resolves.toStrictEqual(CACHED);
    expect(extractCityAreas).toHaveBeenCalledExactlyOnceWith([]);
    expect(checkIsVouchedBy(await readFileProvenance(CITY_AREA_FILE_PATH), INSTALL_VERSION)).toBe(true);
  });

  test("a cached file of this game version that its stamp vouches for is returned without extraction", async () => {
    expect.hasAssertions();

    writeJsonFile(CITY_AREA_FILE_PATH, CACHED);
    await writeStampedFiles([CITY_AREA_FILE_PATH], { command: "city-areas", producerPaths: [TEST_FILENAME] }, () => {});

    await expect(buildCityAreas()).resolves.toStrictEqual(CACHED);
    expect(extractCityAreas).not.toHaveBeenCalled();
  });
});
