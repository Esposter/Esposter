import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock } from "hosted-assets";

import { getHostedAssetProductOrigins } from "#src/services/hostedAssets/getHostedAssetProductOrigins";
import { getLockDifferences } from "#src/services/hostedAssets/getLockDifferences";
import { readLockAt } from "#src/services/hostedAssets/readLockAt";
import { verifyHostedAssets } from "#src/services/hostedAssets/verifyHostedAssets";
import { CloudflareEnvironment } from "@esposter/db-schema";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";

// The lock on disk is the one a publish wrote, and it must be the one committed.
// Every checkout reads the committed lock.
// So a publish whose lock was not committed fails here before any bucket is read.
// Then every object the lock reaches is fetched from each distinct origin an environment reads it from.
// The buckets are read-only and independent.
// Each failure is named by its environments, since a network error from fetch carries no URL of its own.
export const verifyHostedAssetProduct = async (product: HostedAssetProduct, lock: HostedAssetLock): Promise<void> => {
  const differences = getLockDifferences(lock, readLockAt(product, "HEAD"));
  if (differences.length > 0)
    throw new InvalidOperationError(
      Operation.Read,
      `${product.name} lock`,
      `differs from the committed lock at ${differences.join(", ")}`,
    );
  const origins = getHostedAssetProductOrigins(product);
  // A product held in one repository has one origin for every environment, so it is read once, named by the
  // Environments that share it
  const environmentsByOrigin = [
    ...Map.groupBy(Object.values(CloudflareEnvironment), (environment) => origins[environment]),
  ];
  const settled = await Promise.allSettled(environmentsByOrigin.map(([origin]) => verifyHostedAssets(origin, lock)));
  const failures: string[] = [];
  for (const [index, result] of settled.entries()) {
    const label = takeOne(environmentsByOrigin, index)[1].join(", ");
    if (result.status === "fulfilled") console.log(`${label}: ${result.value} objects verified`);
    else failures.push(`${label}: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`);
  }
  if (failures.length > 0) throw new InvalidOperationError(Operation.Read, product.name, failures.join("\n"));
};
