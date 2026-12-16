import type * as pulumi from "@pulumi/pulumi";

import { tokEsposterRemoteCache } from "#src/cloudflare/resources/accountTokens/tokEsposterRemoteCache";

// The remote cache operator's token. The CI caches design reads it from the stack output of this name, with
// `pulumi stack output remoteCacheApiToken --show-secrets`, rather than from ESC.
// An operator command loads it as the token the reference server's CLI reads.
export const remoteCacheApiToken: pulumi.Output<string> = tokEsposterRemoteCache.value;
