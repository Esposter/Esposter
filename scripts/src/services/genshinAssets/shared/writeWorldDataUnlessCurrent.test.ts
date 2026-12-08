import { writeWorldDataUnlessCurrent } from "#src/services/genshinAssets/shared/writeWorldDataUnlessCurrent";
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
  return { WORLD_DATA_ROOT: mkdtempSync(joinPath(tmpdir(), "write-world-data-unless-current-")) };
});

const { readGameVersion } = vi.hoisted(() => ({ readGameVersion: vi.fn<() => Promise<string>>() }));

vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion }));
vi.mock(import("#src/services/shared/constants"), async (importOriginal) => {
  const { join: joinPath } = await import("node:path");
  return { ...(await importOriginal()), WORLD_DATA_DIRECTORY: joinPath(WORLD_DATA_ROOT, "data") };
});

describe(writeWorldDataUnlessCurrent, () => {
  const INSTALL_VERSION = "a";
  const OTHER_VERSION = "b";
  const GROUND = "windrise/ground.json";
  const GROUND_PATH = join(WORLD_DATA_ROOT, "data", GROUND);

  afterEach(() => {
    rmSync(WORLD_DATA_ROOT, { force: true, recursive: true });
  });

  test("a changed ground stamped with another game version keeps that older stamp", async () => {
    expect.hasAssertions();

    readGameVersion.mockResolvedValue(OTHER_VERSION);
    await writeWorldDataUnlessCurrent(GROUND, { features: [{ height: 1 }] });
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    await writeWorldDataUnlessCurrent(GROUND, { features: [{ height: 2 }, { height: 3 }] });

    expect(parseMachineJson(readFileSync(GROUND_PATH, "utf8"))).toStrictEqual({
      features: [{ height: 2 }, { height: 3 }],
    });
    expect((await readFileProvenance(GROUND_PATH))?.gameVersion).toBe(OTHER_VERSION);
  });
});
