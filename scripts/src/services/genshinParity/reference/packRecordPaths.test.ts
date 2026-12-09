import { createMemoryR2BucketClient } from "#src/services/cloudflare/createMemoryR2BucketClient.test";
import { packRecordPaths } from "#src/services/genshinParity/reference/packRecordPaths";
import { createHash } from "node:crypto";
import { rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterAll, describe, expect, test, vi } from "vitest";

// The parity folder is a temporary one, set before the constants that read it are imported
const { directory } = await vi.hoisted(async () => {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join: joinPath } = await import("node:path");
  const folder = mkdtempSync(joinPath(tmpdir(), "parity-records-"));
  process.env.GENSHIN_PARITY_DIRECTORY = folder;
  return { directory: folder };
});

const EDITED_NAME = "edited.bin";
const ORIGINAL = "a";
const EDITED = "b";

// The manifest is read and written in memory: its path comes from the repository, not the parity folder above
vi.mock(import("#src/services/genshinParity/reference/readManifestFile"), async () => {
  const { parseReferenceManifest } = await import("#src/services/genshinParity/reference/parseReferenceManifest");
  return { readManifestFile: () => Promise.resolve(parseReferenceManifest(undefined)) };
});
vi.mock(import("#src/services/genshinParity/reference/writeManifestFile"), () => ({
  writeManifestFile: () => Promise.resolve(),
}));

// The record is edited once it has been hashed, so an upload that reads the original afterwards stores the edit
vi.mock(import("#src/services/genshinParity/reference/packPathObject"), async (importOriginal) => {
  const { packPathObject } =
    await importOriginal<typeof import("#src/services/genshinParity/reference/packPathObject")>();
  const { writeFileSync: write } = await import("node:fs");
  return {
    packPathObject: async (path: string) => {
      const packed = await packPathObject(path);
      if (basename(path) === EDITED_NAME) write(path, EDITED);
      return packed;
    },
  };
});

const sha256Of = (text: string): string => createHash("sha256").update(text).digest("hex");

describe(packRecordPaths, () => {
  afterAll(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("a record edited after it is hashed is stored as the bytes it was hashed from", async () => {
    expect.hasAssertions();

    const path = join(directory, EDITED_NAME);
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

    const [key] = bucket.store.keys();

    expect(key).toContain(sha256Of(ORIGINAL));
  });
});
