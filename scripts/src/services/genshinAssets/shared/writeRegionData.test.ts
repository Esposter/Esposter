import { writeRegionData } from "#src/services/genshinAssets/shared/writeRegionData";
import { readFileProvenance } from "#src/services/provenance/readFileProvenance";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

// The world package's data folder is a temporary one for the test, so no record of the repository is read or written
const { WORLD_DATA_ROOT } = await vi.hoisted(async () => {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join: joinPath } = await import("node:path");
  return { WORLD_DATA_ROOT: mkdtempSync(joinPath(tmpdir(), "write-region-data-")) };
});

const { readGameVersion } = vi.hoisted(() => ({ readGameVersion: vi.fn<() => Promise<string>>() }));

vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion }));
vi.mock(import("#src/services/shared/constants"), async (importOriginal) => {
  const { join: joinPath } = await import("node:path");
  return { ...(await importOriginal()), WORLD_DATA_DIRECTORY: joinPath(WORLD_DATA_ROOT, "data") };
});

describe(writeRegionData, () => {
  const INSTALL_VERSION = "a";
  const OTHER_VERSION = "b";
  const RECORD = "regions/liyue.json";
  const RECORD_PATH = join(WORLD_DATA_ROOT, "data", RECORD);
  const DATA = { landmarks: [] };

  afterEach(() => {
    rmSync(WORLD_DATA_ROOT, { force: true, recursive: true });
  });

  test("rewrites a record whose data is unchanged but whose stamp names another game version", async () => {
    expect.hasAssertions();

    readGameVersion.mockResolvedValue(OTHER_VERSION);
    await writeRegionData(RECORD, DATA);
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    await writeRegionData(RECORD, DATA);

    expect((await readFileProvenance(RECORD_PATH))?.gameVersion).toBe(INSTALL_VERSION);
  });

  test("keeps the stamp of another game version on a record whose data changed", async () => {
    expect.hasAssertions();

    readGameVersion.mockResolvedValue(OTHER_VERSION);
    await writeRegionData(RECORD, DATA);
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    await writeRegionData(RECORD, { ...DATA, rivers: [] });

    expect(parseMachineJson(readFileSync(RECORD_PATH, "utf8"))).toStrictEqual({ landmarks: [], rivers: [] });
    expect((await readFileProvenance(RECORD_PATH))?.gameVersion).toBe(OTHER_VERSION);
  });
});
