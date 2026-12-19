import { readDirectory } from "#src/services/fleet/data/readDirectory";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(readDirectory, () => {
  const getDirectory = setupTemporaryRoot("read-directory-");

  test("a fleet listing includes regular files and omits symbolic links", async () => {
    expect.hasAssertions();

    const path = join(getDirectory(), TEST_FILENAME);
    await writeFile(path, "");
    await symlink(path, `${path}.link`);
    const sha256 = await getFileSha256(path);
    const { files } = await readDirectory(getDirectory());

    expect(files).toStrictEqual([{ name: TEST_FILENAME, sha256, size: 0 }]);
  });
});
