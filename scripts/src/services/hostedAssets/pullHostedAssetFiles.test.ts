import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetRecord } from "#src/models/hostedAssets/HostedAssetRecord";

import { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import { filesPair, filesProductBase } from "#src/services/hostedAssets/constants.test";
import { planHostedAssetFiles } from "#src/services/hostedAssets/planHostedAssetFiles";
import { pullHostedAssetFiles } from "#src/services/hostedAssets/pullHostedAssetFiles";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { CloudflareEnvironment, HostedAssetOriginMap } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { getHostedAssetUrl } from "hosted-assets";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(pullHostedAssetFiles, () => {
  const baseUrl = HostedAssetOriginMap[CloudflareEnvironment.Development];
  const folder = TEST_FILENAME;
  const product: HostedAssetProduct = {
    ...filesProductBase,
    source: { folder, kind: HostedAssetSourceKind.Files, unhostedExtensions: [] },
  };
  const fileA = takeOne(filesPair, 0);
  const fileB = takeOne(filesPair, 1);
  let repositoryRoot: string;

  // The origin serves each stored object at its url, and answers any other url with a missing object
  const serve = async (records: HostedAssetRecord[]) => {
    const bodies = new Map(
      await Promise.all(
        records.map(async (record) => [getHostedAssetUrl(baseUrl, record), await record.read()] as const),
      ),
    );
    vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
      const bytes = typeof url === "string" ? bodies.get(url) : undefined;
      return Promise.resolve(
        bytes === undefined ? new Response(null, { status: 404 }) : new Response(new Uint8Array(bytes)),
      );
    });
  };

  beforeEach(async () => {
    repositoryRoot = await createTempDirectory(TEST_FILENAME);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(repositoryRoot, { force: true, recursive: true });
  });

  test("pull --all on a lock of two objects writes both", async () => {
    expect.hasAssertions();

    // The objects as a publish stored them under the origin, and the lock that names them
    const { lock, records } = planHostedAssetFiles(TEST_FILENAME, filesPair);
    await serve(records);

    await expect(pullHostedAssetFiles(baseUrl, product, lock, [fileA.key, fileB.key], repositoryRoot)).resolves.toBe(2);
    await expect(readFile(join(repositoryRoot, folder, fileA.key))).resolves.toStrictEqual(await fileA.read());
    await expect(readFile(join(repositoryRoot, folder, fileB.key))).resolves.toStrictEqual(await fileB.read());
  });

  test("a lock key that leaves the folder is refused before any file is written", async () => {
    expect.hasAssertions();

    // The lock names a key with a parent segment, and its object is on the origin, so only the path check can refuse it
    const escaping = { ...fileA, key: `../${TEST_FILENAME}.png` };
    const { lock, records } = planHostedAssetFiles(TEST_FILENAME, [escaping]);
    await serve(records);

    await expect(
      pullHostedAssetFiles(baseUrl, product, lock, [escaping.key], repositoryRoot),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ../a.png, leaves its product's folder]`,
    );
  });
});
