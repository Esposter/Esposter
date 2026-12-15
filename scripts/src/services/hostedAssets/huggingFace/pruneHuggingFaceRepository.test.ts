import { commitHuggingFace } from "#src/services/hostedAssets/huggingFace/commitHuggingFace";
import { listHuggingFacePaths } from "#src/services/hostedAssets/huggingFace/listHuggingFacePaths";
import { pruneHuggingFaceRepository } from "#src/services/hostedAssets/huggingFace/pruneHuggingFaceRepository";
import { takeOne } from "@esposter/shared";
import { getHostedAssetPath } from "hosted-assets";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/hostedAssets/huggingFace/commitHuggingFace"));
vi.mock(import("#src/services/hostedAssets/huggingFace/listHuggingFacePaths"));

describe(pruneHuggingFaceRepository, () => {
  const repository = "a/b";
  const scope = "c";
  const liveObject = { extension: ".bin", scope, sha256: "a".repeat(64) };
  const unnamedPath = getHostedAssetPath({ ...liveObject, sha256: "b".repeat(64) });

  test("deletes the files no live object names in one commit", async () => {
    expect.hasAssertions();

    vi.mocked(listHuggingFacePaths).mockResolvedValue([getHostedAssetPath(liveObject), unnamedPath]);

    await expect(
      pruneHuggingFaceRepository({ isDryRun: false, liveObjects: [liveObject], repository, scopes: [scope] }),
    ).resolves.toBe(1);
    expect(commitHuggingFace).toHaveBeenCalledTimes(1);

    const { 2: operations } = takeOne(vi.mocked(commitHuggingFace).mock.calls);

    expect(operations).toStrictEqual([{ operation: "delete", path: unnamedPath }]);
  });

  test("counts them in a dry run without committing", async () => {
    expect.hasAssertions();

    vi.mocked(listHuggingFacePaths).mockResolvedValue([unnamedPath]);

    await expect(
      pruneHuggingFaceRepository({ isDryRun: true, liveObjects: [], repository, scopes: [scope] }),
    ).resolves.toBe(1);
    expect(commitHuggingFace).not.toHaveBeenCalled();
  });
});
