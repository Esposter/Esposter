import type { DryRunOptions } from "#src/models/shared/DryRunOptions";
import type { HostedAssetName } from "hosted-assets";

import { commitHuggingFace } from "#src/services/hostedAssets/huggingFace/commitHuggingFace";
import { listHuggingFacePaths } from "#src/services/hostedAssets/huggingFace/listHuggingFacePaths";
import { toHostedAssetPaths } from "#src/services/hostedAssets/toHostedAssetPaths";

// Deletes, in one commit, each file a repository holds under the scopes that no live object names, and returns how many
// There were. A repository keeps its history, so a deleted file leaves the branch and stops being served at once
export const pruneHuggingFaceRepository = async ({
  isDryRun,
  liveObjects,
  repository,
  scopes,
}: {
  liveObjects: HostedAssetName[];
  repository: string;
  scopes: readonly string[];
} & DryRunOptions): Promise<number> => {
  const livePaths = toHostedAssetPaths(liveObjects);
  const unnamedPaths = (await listHuggingFacePaths(repository, scopes)).filter((path) => !livePaths.has(path));
  if (!isDryRun)
    await commitHuggingFace(
      repository,
      `Remove ${unnamedPaths.length} objects no lock names`,
      unnamedPaths.map((path) => ({ operation: "delete" as const, path })),
    );
  return unnamedPaths.length;
};
