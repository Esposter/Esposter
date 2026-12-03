import type * as pulumi from "@pulumi/pulumi";

import { tokEsposterRemoteCache } from "#src/cloudflare/resources/accountTokens/tokEsposterRemoteCache";

// The remote cache operator's token, which ESC holds under the remote cache key the CI caches design names.
// An operator command loads it as the token the reference server's CLI reads.
export const remoteCacheApiToken: pulumi.Output<string> = tokEsposterRemoteCache.value;
