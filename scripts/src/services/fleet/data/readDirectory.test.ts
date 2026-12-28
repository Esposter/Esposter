import { readDirectory } from "#src/services/fleet/data/readDirectory";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { CACHE_ROOT, getContentAddress } from "@esposter/shared-node/cache";
import { existsSync } from "node:fs";
import { mkdir, stat, symlink, utimes, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/provenance/getFileSha256"), { spy: true });

describe(readDirectory, () => {
  const getDirectory = setupTemporaryRoot("read-directory-");

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("a fleet listing includes regular files and omits symbolic links", async () => {
    expect.hasAssertions();

    const path = join(getDirectory(), TEST_FILENAME);
    await writeFile(path, "");
    await symlink(path, `${path}.link`);
    const sha256 = await getFileSha256(path);
    const { files } = await readDirectory(getDirectory());

    expect(files).toStrictEqual([{ name: TEST_FILENAME, sha256, size: 0 }]);
  });

  test("a link to a folder is listed as the folder", async () => {
    expect.hasAssertions();

    const directory = join(getDirectory(), "a");
    const target = join(getDirectory(), "b");
    await mkdir(directory);
    await mkdir(target);
    await symlink(target, join(directory, "link"), "junction");
    const { directories } = await readDirectory(directory);

    expect(directories).toStrictEqual(["link"]);
  });

  test("a file changed within the racy window is hashed again on the next listing", async () => {
    expect.hasAssertions();

    const directory = getDirectory();
    const path = join(directory, TEST_FILENAME);
    await writeFile(path, "a");
    const { ctimeNs } = await stat(path, { bigint: true });
    const changed = Temporal.Instant.fromEpochNanoseconds(ctimeNs);
    const clock = vi.spyOn(Temporal.Now, "instant").mockReturnValue(changed.add({ seconds: 1 }));
    await readDirectory(directory);
    const hash = vi.mocked(getFileSha256).mockClear();
    clock.mockReturnValue(changed.add({ seconds: 3 }));
    await readDirectory(directory);

    expect(hash).toHaveBeenCalledExactlyOnceWith(path);

    hash.mockClear();
    await readDirectory(directory);

    expect(hash).not.toHaveBeenCalled();
  });

  test("a listing removes the superseded digest file the change replaced", async () => {
    expect.hasAssertions();

    const directory = getDirectory();
    const superseded = join(CACHE_ROOT, "fleet-digests", `${getContentAddress(resolve(directory))}.json`);
    await mkdir(dirname(superseded), { recursive: true });
    await writeFile(superseded, "{}");
    await readDirectory(directory);

    expect(existsSync(superseded)).toBe(false);
  });

  test("a repeat listing hashes only changed files even with the modification time restored", async () => {
    expect.hasAssertions();

    const directory = getDirectory();
    const path = join(directory, TEST_FILENAME);
    await writeFile(path, "a");
    await utimes(path, 1, 1);
    await writeFile(join(directory, "unchanged"), "unchanged");
    vi.spyOn(Temporal.Now, "instant").mockReturnValue(Temporal.Now.instant().add({ seconds: 3 }));
    await readDirectory(directory);
    const hash = vi.mocked(getFileSha256).mockClear();
    await readDirectory(directory);

    expect(hash).not.toHaveBeenCalled();

    await writeFile(path, "b");
    await utimes(path, 1, 1);
    const last = await readDirectory(directory);

    expect(hash).toHaveBeenCalledExactlyOnceWith(path);
    expect(last.files).toContainEqual({ name: TEST_FILENAME, sha256: getContentAddress("b"), size: 1 });
  });
});
