import { removeUnlinkedLayoutStores } from "#src/services/genshinAssets/shared/removeUnlinkedLayoutStores";
import { mkdirSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { ROOT } = await vi.hoisted(async () => {
  const { TEMP_ROOT } = await import("@esposter/shared-node/cache");
  const { join: joinPath } = await import("node:path");
  return { ROOT: joinPath(TEMP_ROOT, "remove-unlinked-layout-stores-test") };
});

vi.mock(import("#src/services/genshinAssets/shared/constants"), async (importOriginal) => {
  const { join: joinPath } = await import("node:path");
  return {
    ...(await importOriginal()),
    EXTRACTED_DIRECTORY: joinPath(ROOT, "extracted"),
    LAYOUT_STORES_DIRECTORY: joinPath(ROOT, "layouts"),
  };
});

describe(removeUnlinkedLayoutStores, () => {
  const LAYOUTS = join(ROOT, "layouts");

  beforeEach(() => {
    rmSync(ROOT, { force: true, recursive: true });
  });

  afterEach(() => {
    rmSync(ROOT, { force: true, recursive: true });
  });

  test("a store goes once no component links into it, and a running extraction's staged blocks stay", async () => {
    expect.hasAssertions();

    const linkedBlock = join(LAYOUTS, "b", "1");
    const layout = join(ROOT, "extracted", "component", "layout");
    for (const directory of [linkedBlock, join(LAYOUTS, "a", "1"), join(LAYOUTS, "b-staged"), layout])
      mkdirSync(directory, { recursive: true });
    symlinkSync(linkedBlock, join(layout, "1"), "junction");
    await removeUnlinkedLayoutStores();

    expect(readdirSync(LAYOUTS).toSorted()).toStrictEqual(["b", "b-staged"]);
  });
});
