import { createMemoryR2BucketClient } from "#src/services/cloudflare/createMemoryR2BucketClient.test";
import { packRecordPaths } from "#src/services/genshinParity/reference/packRecordPaths";
import { createHash } from "node:crypto";
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, test, vi } from "vitest";

// The parity folder is a temporary one, set before the constants that read it are imported. The snapshot folder is
// One of the temporary folder's own too, so what a run leaves in it is counted
const { directory, hashedPaths, snapshotRoot } = await vi.hoisted(async () => {
  const { mkdtempSync } = await import("node:fs");
  const { join: joinPath } = await import("node:path");
  const { tmpdir } = await vi.importActual<typeof import("node:os")>("node:os");
  const folder = mkdtempSync(joinPath(tmpdir(), "parity-records-"));
  process.env.GENSHIN_PARITY_DIRECTORY = folder;
  return {
    directory: folder,
    hashedPaths: [] as string[],
    snapshotRoot: mkdtempSync(joinPath(tmpdir(), "snapshots-")),
  };
});

// A record the table names, since a path no row names is refused before any test's file is read
const RECORD_NAME = "city-areas.json";
const EDITED = "b";

vi.mock(import("node:os"), async (importOriginal) => ({ ...(await importOriginal()), tmpdir: () => snapshotRoot }));

// The manifest is read and written in memory: its path comes from the repository, not the parity folder above
vi.mock(import("#src/services/genshinParity/reference/readManifestFile"), async () => {
  const { parseReferenceManifest } = await import("#src/services/genshinParity/reference/parseReferenceManifest");
  return { readManifestFile: () => Promise.resolve(parseReferenceManifest(undefined)) };
});
vi.mock(import("#src/services/genshinParity/reference/writeManifestFile"), () => ({
  writeManifestFile: () => Promise.resolve(),
}));

// Each hash is recorded. The record is edited once its snapshot has been hashed, so an upload that reads the
// Original afterwards would store the edit
vi.mock(import("#src/services/genshinParity/reference/packPathObject"), async (importOriginal) => {
  const { packPathObject } =
    await importOriginal<typeof import("#src/services/genshinParity/reference/packPathObject")>();
  const { writeFileSync: write } = await import("node:fs");
  return {
    packPathObject: async (path: string) => {
      hashedPaths.push(path);
      const packed = await packPathObject(path);
      if (path.startsWith(snapshotRoot)) write(join(directory, RECORD_NAME), EDITED);
      return packed;
    },
  };
});

const sha256Of = (text: string): string => createHash("sha256").update(text).digest("hex");

describe(packRecordPaths, () => {
  const ORIGINAL = "a";

  afterAll(() => {
    rmSync(directory, { force: true, recursive: true });
    rmSync(snapshotRoot, { force: true, recursive: true });
  });

  test("a record edited after it is hashed is stored as the bytes it was hashed from", async () => {
    expect.hasAssertions();

    const path = join(directory, RECORD_NAME);
    writeFileSync(path, ORIGINAL);
    const bucket = createMemoryR2BucketClient();
    const { put } = bucket;
    const storedBodies: string[] = [];
    bucket.put = async (key, body, options) => {
      storedBodies.push(await new Response(body).text());
      return put(key, body, options);
    };

    await packRecordPaths([path], false, [bucket]);

    expect(storedBodies).toStrictEqual([ORIGINAL]);
    expect(readdirSync(snapshotRoot)).toStrictEqual([]);

    const [key] = bucket.store.keys();

    expect(key).toContain(sha256Of(ORIGINAL));
  });

  test("a record whose upload fails leaves no snapshot behind", async () => {
    expect.hasAssertions();

    const path = join(directory, RECORD_NAME);
    writeFileSync(path, ORIGINAL);
    const bucket = createMemoryR2BucketClient();
    bucket.put = () => Promise.reject(new Error("the upload was refused"));

    await expect(packRecordPaths([path], false, [bucket])).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: the upload was refused]`,
    );
    expect(readdirSync(snapshotRoot)).toStrictEqual([]);
  });

  test("a dry run hashes each record where it is and copies none", async () => {
    expect.hasAssertions();

    const path = join(directory, RECORD_NAME);
    writeFileSync(path, ORIGINAL);
    const bucket = createMemoryR2BucketClient();
    const hashedBefore = hashedPaths.length;

    await packRecordPaths([path], true, [bucket]);

    expect(hashedPaths.slice(hashedBefore)).toStrictEqual([path]);
    expect(bucket.store.size).toBe(0);
    expect(readdirSync(snapshotRoot)).toStrictEqual([]);
  });

  test("a record with no writer is refused before a path is read", async () => {
    expect.hasAssertions();

    const path = join(directory, "transfer", "mondstadt-gate-walls.zip");
    const hashedBefore = hashedPaths.length;

    await expect(packRecordPaths([path], true, [])).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: transfer/mondstadt-gate-walls.zip, has no row in the record table, so no command writes it and it cannot be packed]`,
    );
    expect(hashedPaths.slice(hashedBefore)).toStrictEqual([]);
  });
});
