import type { HostedAssetLock } from "hosted-assets";

import { MAX_CONCURRENT_VERIFY_FETCHES } from "#src/services/hostedAssets/constants";
import { getLockRefs } from "#src/services/hostedAssets/getLockRefs";
import { toLockedBytesMap } from "#src/services/hostedAssets/toLockedBytesMap";
import { verifyHostedAssetObject } from "#src/services/hostedAssets/verifyHostedAssetObject";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { settleAll } from "@esposter/shared";
import { getHostedAssetPath, HOSTED_ASSETS_FETCH_TIMEOUT_MS } from "hosted-assets";

// Every object the lock reaches, as one origin serves it.
// Each index is fetched and checked as it is read.
// Each object the lock names, or an index names, is fetched once however many names reach it.
// Resolves to how many distinct objects were checked, the indexes included.
export const verifyHostedAssets = async (baseUrl: string, lock: HostedAssetLock): Promise<number> => {
  const lockedBytesMap = toLockedBytesMap(lock);
  const { indexes, objects } = await getLockRefs(
    [lock],
    async (index) =>
      parseMachineJson(
        (await verifyHostedAssetObject(baseUrl, index, lockedBytesMap.get(getHostedAssetPath(index)))).toString("utf8"),
      ),
    MAX_CONCURRENT_VERIFY_FETCHES,
  );
  await settleAll(
    // An object may be megabytes sharing the line with a wave of others, so its read has the long timeout
    objects.map(
      (name) => () =>
        verifyHostedAssetObject(
          baseUrl,
          name,
          lockedBytesMap.get(getHostedAssetPath(name)),
          HOSTED_ASSETS_FETCH_TIMEOUT_MS,
        ),
    ),
    MAX_CONCURRENT_VERIFY_FETCHES,
  );
  return indexes.length + objects.length;
};
