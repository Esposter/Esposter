import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { assertScopeUnclaimed } from "#src/services/hostedAssets/assertScopeUnclaimed";
import { commitHostedAssetLock } from "#src/services/hostedAssets/commitHostedAssetLock";
import { formatHostedAssetFilesDryRun } from "#src/services/hostedAssets/formatHostedAssetFilesDryRun";
import { formatHostedAssetLock } from "#src/services/hostedAssets/formatHostedAssetLock";
import { getHostedAssetFilesScope } from "#src/services/hostedAssets/getHostedAssetFilesScope";
import { getHostedAssetFilesSource } from "#src/services/hostedAssets/getHostedAssetFilesSource";
import { getHostedAssetLockFilePath } from "#src/services/hostedAssets/getHostedAssetLockFilePath";
import { getHostedAssetProductOrigins } from "#src/services/hostedAssets/getHostedAssetProductOrigins";
import { storeHostedAssetsInHuggingFace } from "#src/services/hostedAssets/huggingFace/storeHostedAssetsInHuggingFace";
import { mergeHostedAssetLock } from "#src/services/hostedAssets/mergeHostedAssetLock";
import { planHostedAssetFiles } from "#src/services/hostedAssets/planHostedAssetFiles";
import { pruneHostedAssetProduct } from "#src/services/hostedAssets/pruneHostedAssetProduct";
import { readHostedAssetSourceFolder } from "#src/services/hostedAssets/readHostedAssetSourceFolder";
import { readOtherHostedAssetLocks } from "#src/services/hostedAssets/readOtherHostedAssetLocks";
import { readPublishedHostedAssetLock } from "#src/services/hostedAssets/readPublishedHostedAssetLock";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { CloudflareEnvironment } from "@esposter/db-schema";

// A files product held in a Hugging Face repository is published to that one repository, whatever the environment. A
// Third party's store cannot be read off the lock, so even a lock that stays as it is lists the repository and stores
// What it lacks, which is what moves a product onto the repository the first time. The lock is committed once every
// Object is stored and read back, then the repository is pruned of what no deployed lock names. A dry run stores
// Nothing and needs no credential
export const publishHostedAssetFilesToHuggingFace = async (
  product: { huggingFaceRepository: string } & HostedAssetProduct,
  isDryRun: boolean,
): Promise<string> => {
  const { folder, unhostedExtensions } = getHostedAssetFilesSource(product);
  const scope = getHostedAssetFilesScope(product);
  const files = await readHostedAssetSourceFolder(REPOSITORY_ROOT, folder, unhostedExtensions);
  const currentLock = await readPublishedHostedAssetLock(getHostedAssetLockFilePath(product));
  assertScopeUnclaimed(scope, await readOtherHostedAssetLocks(product));
  const plan = planHostedAssetFiles(scope, files);
  const nextLock = mergeHostedAssetLock(product, currentLock, [scope], plan.lock);
  if (isDryRun) return formatHostedAssetFilesDryRun(product.name, currentLock, nextLock, plan.records);
  const origin = getHostedAssetProductOrigins(product)[CloudflareEnvironment.Production];
  const storedCount = await storeHostedAssetsInHuggingFace(
    product.huggingFaceRepository,
    product.scopes,
    origin,
    plan.records,
  );
  if (formatHostedAssetLock(nextLock) !== formatHostedAssetLock(currentLock))
    await commitHostedAssetLock(product, [scope], plan.lock);
  return `${product.name}: ${plan.records.length} objects, ${storedCount} stored in ${product.huggingFaceRepository}\n${await pruneHostedAssetProduct(product, false)}`;
};
