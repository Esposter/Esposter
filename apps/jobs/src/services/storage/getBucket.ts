import type { StorageBucketBinding } from "@esposter/db";
import type { StorageBucket } from "@esposter/db-schema";

import { getUnitBlobs } from "#src/services/shared/getUnitBlobs";
import { recordStorageBucket } from "@esposter/db";
import { getStorageBucketBindingName } from "@esposter/db-schema";
import { env } from "cloudflare:workers";

// Every bucket name has a binding declared for it, so the lookup is total over the enum. The binding records the reads
// And writes its calls make into the unit of work they run in, and records nothing outside one
export const getBucket = <TStorageBucket extends StorageBucket>(
  storageBucket: TStorageBucket,
): StorageBucketBinding<TStorageBucket> =>
  recordStorageBucket(storageBucket, Reflect.get(env, getStorageBucketBindingName(storageBucket)), getUnitBlobs);
