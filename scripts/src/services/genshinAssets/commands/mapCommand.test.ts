import type { Provenance } from "#src/models/provenance/Provenance";

import { mapCommand } from "#src/services/genshinAssets/commands/mapCommand";
import { buildAssetMap } from "#src/services/genshinAssets/shared/buildAssetMap";
import { ASSET_MAP_PATH, INSTALLED_BLOCKS_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { placeCabMap } from "#src/services/genshinAssets/shared/placeCabMap";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { readFileProvenance } from "#src/services/provenance/readFileProvenance";
import { defineCommand, runCommand } from "citty";
import { existsSync } from "node:fs";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("node:fs"), async (importOriginal) => ({
  ...(await importOriginal()),
  existsSync: vi.fn<typeof existsSync>(() => true),
}));
vi.mock(import("#src/services/genshinAssets/shared/buildAssetMap"), () => ({
  buildAssetMap: vi.fn<(shardCount?: number) => Promise<void>>(() => Promise.resolve()),
}));
vi.mock(import("#src/services/genshinAssets/shared/placeCabMap"), () => ({
  placeCabMap: vi.fn<() => Promise<void>>(() => Promise.resolve()),
}));
vi.mock(import("#src/services/genshinAssets/shared/writeAssetIndex"), () => ({
  writeAssetIndex: vi.fn<() => Promise<number>>(() => Promise.resolve(0)),
}));
vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({
  readGameVersion: vi.fn<() => Promise<string>>(() => Promise.resolve("")),
}));
vi.mock(import("#src/services/provenance/readFileProvenance"), () => ({
  readFileProvenance: vi.fn<(file: string) => Promise<Provenance | undefined>>(() => Promise.resolve(undefined)),
}));

describe("mapCommand", () => {
  const INSTALL_VERSION = "a";
  const stamp: Provenance = {
    command: "map",
    gameVersion: INSTALL_VERSION,
    operatingSystem: { platform: "", release: "", version: "" },
    producer: { commit: "", isDirty: false, producerPaths: [] },
    sources: [],
    tools: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readGameVersion).mockResolvedValue(INSTALL_VERSION);
    vi.mocked(readFileProvenance).mockResolvedValue(stamp);
  });

  test("the map is remade for another game version", async () => {
    expect.hasAssertions();

    vi.mocked(readFileProvenance).mockResolvedValue({ ...stamp, gameVersion: "b" });

    await runCommand(defineCommand({ subCommands: { map: mapCommand } }), { rawArgs: ["map"] });

    expect(buildAssetMap).toHaveBeenCalledExactlyOnceWith(undefined);
    expect(placeCabMap).not.toHaveBeenCalled();
  });

  test.each([ASSET_MAP_PATH, INSTALLED_BLOCKS_DIRECTORY])("rebuilds when %s is missing", async (path) => {
    expect.hasAssertions();

    vi.mocked(existsSync).mockImplementation((candidate) => candidate !== path);
    await runCommand(defineCommand({ subCommands: { map: mapCommand } }), { rawArgs: ["map"] });

    expect(buildAssetMap).toHaveBeenCalledExactlyOnceWith(undefined);
    expect(placeCabMap).not.toHaveBeenCalled();
  });
});
