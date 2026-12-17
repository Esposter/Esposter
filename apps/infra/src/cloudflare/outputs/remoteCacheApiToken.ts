import type * as pulumi from "@pulumi/pulumi";

import { tokEsposterRemoteCache } from "#src/cloudflare/resources/accountTokens/tokEsposterRemoteCache";

// The remote cache operator's token, which ESC also holds. An operator command reads it from the stack output of this
// Name with `pulumi stack output remoteCacheApiToken --show-secrets`, as the token the reference server's CLI reads.
export const remoteCacheApiToken: pulumi.Output<string> = tokEsposterRemoteCache.value;
