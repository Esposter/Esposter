import { readDirectory } from "#src/services/fleet/data/readDirectory";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(readDirectory, () => {
  const getDirectory = setupTemporaryRoot("read-directory-");

  // Tar keeps a file's mtime in whole seconds, so a source's fraction past the half would round to a second its copy
  // Never reads, and the file would be selected again on every sync
  test("truncates a file's mtime to the second, as tar writes it", async () => {
    expect.hasAssertions();

    const path = join(getDirectory(), "a");
    writeFileSync(path, "");
    utimesSync(path, 10.7, 10.7);
    const { files } = await readDirectory(getDirectory());

    expect(files).toStrictEqual([{ mtime: 10, name: "a", size: 0 }]);
  });
});
