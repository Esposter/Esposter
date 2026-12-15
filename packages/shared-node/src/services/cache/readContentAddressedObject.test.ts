import { readContentAddressedObject } from "#src/services/cache/readContentAddressedObject";
import { createTempDirectory } from "#src/services/dataRoot/createTempDirectory";
import { existsSync } from "node:fs";
import { readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("node:fs/promises"), async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, writeFile: vi.fn<typeof actual.writeFile>(actual.writeFile) };
});

describe(readContentAddressedObject, () => {
  // The SHA-256 of the empty string
  const hash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
  let directory: string;

  beforeEach(async () => {
    directory = await createTempDirectory("content-cache-");
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("reads an object the cache holds without downloading it", async () => {
    expect.hasAssertions();

    const download = vi.fn<() => Promise<Uint8Array>>();
    await writeFile(join(directory, hash), "");

    await expect(readContentAddressedObject(hash, download, directory)).resolves.toStrictEqual(Buffer.from(""));
    expect(download).not.toHaveBeenCalled();
  });

  test("keeps a download that hashes to its name", async () => {
    expect.hasAssertions();

    await expect(
      readContentAddressedObject(hash, () => Promise.resolve(new Uint8Array()), directory),
    ).resolves.toStrictEqual(Buffer.from(""));
    await expect(readdir(directory)).resolves.toStrictEqual([hash]);
  });

  // A download is kept only as the object its name promises, or every later read would serve the wrong bytes
  test("refuses a download that does not hash to its name", async () => {
    expect.hasAssertions();

    await expect(
      readContentAddressedObject(hash, () => Promise.resolve(Buffer.from("0")), directory),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855, does not hash to its name]`,
    );
    expect(existsSync(join(directory, hash))).toBe(false);
  });

  // A write that fails after it creates its part file leaves that file behind unless the failure removes it, and each
  // Failed download would leave one more
  test("removes the part file a failed write leaves behind", async () => {
    expect.hasAssertions();

    const actual = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
    vi.mocked(writeFile).mockImplementationOnce(async (file, data) => {
      await actual.writeFile(file, data);
      throw new Error(" ");
    });

    await expect(
      readContentAddressedObject(hash, () => Promise.resolve(new Uint8Array()), directory),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error:  ]`);
    await expect(readdir(directory)).resolves.toStrictEqual([]);
  });

  // A name climbing out of the directory would read a file outside the cache, so it is refused before any read
  test("refuses a name that climbs out of the directory", async () => {
    expect.hasAssertions();

    const download = vi.fn<() => Promise<Uint8Array>>();

    await expect(readContentAddressedObject("../x", download, directory)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ../x, is not a SHA-256 hex digest]`,
    );
    expect(download).not.toHaveBeenCalled();
  });
});
