import D1WritePermissionGroup from "#src/cloudflare/constants/D1WritePermissionGroup";
import { tokenAdminProvider } from "#src/cloudflare/providers/tokenAdminProvider";
import { getAccountTokenPermissionGroupId } from "#src/cloudflare/services/getAccountTokenPermissionGroupId";
import { getAccountWideResources } from "#src/cloudflare/services/getAccountWideResources";
import { CLOUDFLARE_ACCOUNT_ID, CloudflareAssetType, getCloudflareAccountResourceName } from "@esposter/db-schema";
import * as cloudflare from "@pulumi/cloudflare";

const tokenName = getCloudflareAccountResourceName(CloudflareAssetType.Token, "remote-cache");
// The remote cache operator's token: the reference server's Worker, its D1 database and its R2 bucket, and the zones'
// Read and Workers Routes groups its custom domain needs, with no Queue group
export const tokEsposterRemoteCache: cloudflare.AccountToken = new cloudflare.AccountToken(
  tokenName,
  {
    accountId: CLOUDFLARE_ACCOUNT_ID,
    name: tokenName,
    policies: [
      {
        effect: "allow",
        permissionGroups: [
          "Account Settings Read",
          D1WritePermissionGroup,
          "Workers R2 Storage Write",
          "Workers Scripts Write",
        ].map((name) => ({ id: getAccountTokenPermissionGroupId(name) })),
        resources: JSON.stringify(getAccountWideResources()),
      },
      {
        effect: "allow",
        permissionGroups: ["Workers Routes Write", "Zone Read"].map((name) => ({
          id: getAccountTokenPermissionGroupId(name),
        })),
        resources: JSON.stringify({
          [`com.cloudflare.api.account.${CLOUDFLARE_ACCOUNT_ID}`]: { "com.cloudflare.api.account.zone.*": "*" },
        }),
      },
    ],
  },
  { protect: true, provider: tokenAdminProvider },
);
