import type { CloudflareEnvironment } from "@esposter/db-schema";

import { readWranglerConfiguration } from "#src/workers/services/readWranglerConfiguration";
import {
  CLOUDFLARE_ACCOUNT_ID,
  CloudflareAssetType,
  CloudflareCoreDatabaseIdMap,
  CloudflareDatabaseRole,
  getCloudflareResourceName,
} from "@esposter/db-schema";
import { expect, test } from "vitest";

interface WranglerCoreEnvironment {
  d1_databases: { binding: string; database_id: string; database_name: string }[];
}

// The names a Worker's wrangler.jsonc shares with Pulumi and the app.
// A wrangler config that names a queue, bucket or database Pulumi does not create binds to nothing.
// Each expected name is built by the same function Pulumi calls, so the two cannot disagree.
// The suite passes its own package's file, so it runs from the repo root too.
/* oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- limit: the caller names its Worker's
   environment */
export const setupWranglerSuite = <Environment extends WranglerCoreEnvironment>(
  path: string,
  environment: CloudflareEnvironment,
): Environment => {
  const configuration = readWranglerConfiguration<{
    account_id: string;
    env: Record<CloudflareEnvironment, Environment>;
  }>(path);
  const wrangler = configuration.env[environment];

  test("deploys into the committed account, which each environment inherits", () => {
    expect.hasAssertions();

    expect(configuration.account_id).toBe(CLOUDFLARE_ACCOUNT_ID);
  });

  test("binds the core database by its environment's name and id", () => {
    expect.hasAssertions();

    expect(wrangler.d1_databases).toStrictEqual([
      {
        binding: "CORE",
        database_id: CloudflareCoreDatabaseIdMap[environment],
        database_name: getCloudflareResourceName(
          environment,
          CloudflareAssetType.D1Database,
          CloudflareDatabaseRole.Core,
        ),
      },
    ]);
  });

  return wrangler;
};
