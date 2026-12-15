import type { HostedAssetRecord } from "#src/models/hostedAssets/HostedAssetRecord";

import { commitHuggingFace } from "#src/services/hostedAssets/huggingFace/commitHuggingFace";
import { listHuggingFacePaths } from "#src/services/hostedAssets/huggingFace/listHuggingFacePaths";
import { storeHostedAssetsInHuggingFace } from "#src/services/hostedAssets/huggingFace/storeHostedAssetsInHuggingFace";
import { verifyHostedAssetObject } from "#src/services/hostedAssets/verifyHostedAssetObject";
import { takeOne } from "@esposter/shared";
import { getHostedAssetPath } from "hosted-assets";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/hostedAssets/huggingFace/commitHuggingFace"));
vi.mock(import("#src/services/hostedAssets/huggingFace/listHuggingFacePaths"));
vi.mock(import("#src/services/hostedAssets/verifyHostedAssetObject"));

describe(storeHostedAssetsInHuggingFace, () => {
  const repository = "a/b";
  const origin = "https://c.d";
  const scope = "e";
  const createRecord = (sha256: string): HostedAssetRecord => ({
    byteLength: 1,
    extension: ".bin",
    isIndex: false,
    read: () => Promise.resolve(Buffer.from("f")),
    scope,
    sha256,
  });
  const heldRecord = createRecord("a".repeat(64));
  const missingRecord = createRecord("b".repeat(64));

  test("stores only what the repository lacks, then reads it back from the origin", async () => {
    expect.hasAssertions();

    vi.mocked(listHuggingFacePaths).mockResolvedValue([getHostedAssetPath(heldRecord)]);

    await expect(
      storeHostedAssetsInHuggingFace(repository, [scope], origin, [heldRecord, missingRecord]),
    ).resolves.toBe(1);
    expect(commitHuggingFace).toHaveBeenCalledTimes(1);

    const { 2: operations } = takeOne(vi.mocked(commitHuggingFace).mock.calls);

    expect(operations).toHaveLength(1);

    const operation = takeOne(operations);

    expect(operation.operation).toBe("addOrUpdate");
    expect(operation.path).toBe(getHostedAssetPath(missingRecord));
    expect(verifyHostedAssetObject).toHaveBeenCalledTimes(1);

    const [calledOrigin, lockObject, byteLength] = takeOne(vi.mocked(verifyHostedAssetObject).mock.calls);

    expect(calledOrigin).toBe(origin);
    expect(lockObject.sha256).toBe(missingRecord.sha256);
    expect(byteLength).toBe(missingRecord.byteLength);
  });

  test("makes no commit and no read when the repository holds every record", async () => {
    expect.hasAssertions();

    vi.mocked(listHuggingFacePaths).mockResolvedValue([getHostedAssetPath(heldRecord)]);

    await expect(storeHostedAssetsInHuggingFace(repository, [scope], origin, [heldRecord])).resolves.toBe(0);
    expect(commitHuggingFace).not.toHaveBeenCalled();
    expect(verifyHostedAssetObject).not.toHaveBeenCalled();
  });
});
