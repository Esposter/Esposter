import type { StorageBucketBinding } from "@esposter/db";
import type { StorageBucket } from "@esposter/db-schema";

import { getStorageBucketBindingName } from "@esposter/db-schema";
import { env } from "cloudflare:workers";

// This Worker binds only the resource-assets bucket, as RESOURCE_ASSETS in wrangler.jsonc, so getBucket is only called
// For it A bucket it does not bind has no binding to read
export const getBucket = <TStorageBucket extends StorageBucket>(
  storageBucket: TStorageBucket,
): StorageBucketBinding<TStorageBucket> => Reflect.get(env, getStorageBucketBindingName(storageBucket));
