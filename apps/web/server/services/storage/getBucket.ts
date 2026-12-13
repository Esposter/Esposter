import type { StorageBucketBinding } from "@esposter/db";
import type { StorageBucket } from "@esposter/db-schema";

import { requestBlobsStorage } from "#server/services/storage/requestBlobs";
import { recordStorageBucket } from "@esposter/db";
import { getStorageBucketBindingName } from "@esposter/db-schema";
import { env } from "cloudflare:workers";

// Every bucket name has a binding declared for it, so the lookup is total over the enum
export const getBucket = <TStorageBucket extends StorageBucket>(
  storageBucket: TStorageBucket,
): StorageBucketBinding<TStorageBucket> =>
  recordStorageBucket(storageBucket, Reflect.get(env, getStorageBucketBindingName(storageBucket)), () =>
    requestBlobsStorage.getStore(),
  );
