import { CloudflareAssetType } from "#src/models/cloudflare/CloudflareAssetType";
import { CloudflareEnvironment } from "#src/models/cloudflare/CloudflareEnvironment";
import { CLOUDFLARE_WORKLOAD } from "#src/services/cloudflare/constants";
import { getCloudflareResourceName } from "#src/services/cloudflare/getCloudflareResourceName";
import { describe, expect, test } from "vitest";

describe(getCloudflareResourceName, () => {
  test("spells environment, asset type, workload and purpose in order", () => {
    expect.hasAssertions();

    expect(getCloudflareResourceName(CloudflareEnvironment.Production, CloudflareAssetType.R2Bucket, "a")).toBe(
      `prod-r2-${CLOUDFLARE_WORKLOAD}-a`,
    );
  });
});
