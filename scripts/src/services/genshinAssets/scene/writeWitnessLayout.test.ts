import type { readGameVersion as baseReadGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { createStamp } from "#src/services/gameVersion/createStamp.test";
import { writeWitnessLayout } from "#src/services/genshinAssets/scene/writeWitnessLayout";
import { PROVENANCE_NAME } from "#src/services/provenance/constants";
import { WITNESS_LAYOUT_FILE_NAME } from "genshin-world/sceneExport";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { WITNESS_ROOT } = await vi.hoisted(async () => {
  const { TEMP_ROOT } = await import("@esposter/shared-node/cache");
  const { join: joinPath } = await import("node:path");
  return { WITNESS_ROOT: joinPath(TEMP_ROOT, "write-witness-layout-test") };
});

const { readGameVersion } = vi.hoisted(() => ({ readGameVersion: vi.fn<typeof baseReadGameVersion>() }));

vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion }));

vi.mock(import("#src/services/genshinAssets/shared/constants"), async (importOriginal) => ({
  ...(await importOriginal()),
  EXTRACTED_DIRECTORY: WITNESS_ROOT,
}));

describe(writeWitnessLayout, () => {
  const INSTALL_VERSION = "7.1.0";
  const OLD_VERSION = "7.0.0";
  const COMPONENT = DerivedAssetComponent.Character;
  const COMPONENT_ROOT = join(WITNESS_ROOT, COMPONENT);

  beforeEach(() => {
    rmSync(WITNESS_ROOT, { force: true, recursive: true });
    mkdirSync(COMPONENT_ROOT, { recursive: true });
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
  });

  afterEach(() => {
    vi.resetAllMocks();
    rmSync(WITNESS_ROOT, { force: true, recursive: true });
  });

  test("a layout of exports stamped with another game version is refused", async () => {
    expect.hasAssertions();

    writeFileSync(
      join(COMPONENT_ROOT, PROVENANCE_NAME),
      JSON.stringify(createStamp(`extract ${COMPONENT}`, OLD_VERSION)),
    );

    await expect(writeWitnessLayout(COMPONENT)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: character, is stamped with game 7.0.0, not the install's 7.1.0]`,
    );
    expect(existsSync(join(COMPONENT_ROOT, WITNESS_LAYOUT_FILE_NAME))).toBe(false);
  });

  test("a layout of exports with no stamp is refused", async () => {
    expect.hasAssertions();

    await expect(writeWitnessLayout(COMPONENT)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: character, has no provenance stamp, so its game version is unknown]`,
    );
    expect(existsSync(join(COMPONENT_ROOT, WITNESS_LAYOUT_FILE_NAME))).toBe(false);
  });
});
