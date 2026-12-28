import { ROOT_LAYOUTS_FOLDER, STAGED_LAYOUTS_INFIX } from "#src/services/genshinAssets/shared/constants";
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

  test.each(["layout", ROOT_LAYOUTS_FOLDER])("a store goes once no %s folder links into it", async (folder) => {
    expect.hasAssertions();

    const linkedBlock = join(LAYOUTS, "b", "1");
    const layout = join(ROOT, "extracted", "component", folder);
    for (const directory of [linkedBlock, join(LAYOUTS, "a", "1"), layout]) mkdirSync(directory, { recursive: true });
    symlinkSync(linkedBlock, join(layout, "1"), "junction");
    await removeUnlinkedLayoutStores();

    expect(readdirSync(LAYOUTS).toSorted()).toStrictEqual(["b"]);
  });

  test("a running extraction's store and staged blocks stay before it links any, and a killed one's go", async () => {
    expect.hasAssertions();

    const runningStaged = `a${STAGED_LAYOUTS_INFIX}${process.pid}-a`;
    // The largest id 32 bits hold, which no system gives a process
    const killedStaged = `b${STAGED_LAYOUTS_INFIX}${2 ** 31 - 1}-a`;
    for (const store of ["a", runningStaged, "b", killedStaged]) mkdirSync(join(LAYOUTS, store), { recursive: true });
    await removeUnlinkedLayoutStores();

    expect(readdirSync(LAYOUTS).toSorted()).toStrictEqual(["a", runningStaged]);
  });
});
