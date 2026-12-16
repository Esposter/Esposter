import { resolveBuildDirectory } from "#src/services/recreation/animeStudio/resolveBuildDirectory";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdir, realpath, symlink } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(resolveBuildDirectory, () => {
  const getRoot = setupTemporaryRoot("build-directory-");

  test("names a directory reached through a symlink by its real path, creating it first", async () => {
    expect.hasAssertions();

    const root = getRoot();
    await mkdir(join(root, "real"));
    await symlink(join(root, "real"), join(root, "link"));
    const realDirectory = await realpath(join(root, "real"));

    expect(resolveBuildDirectory(join(root, "link", "tools"))).toBe(join(realDirectory, "tools"));
  });
});
