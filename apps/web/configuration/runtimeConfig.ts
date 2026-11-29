import type { NuxtConfig } from "nuxt/schema";

import { getHostedAssetOrigin } from "#configuration/getHostedAssetOrigin";

import { execFileSync } from "../../../packages/shared-node/src/services/childProcess/execFileSync.ts";

// Only what the browser needs — everything under `public` is serialised into the client payload. Server code reads its
// Secrets straight off the environment under their own names, checked at startup by the environment plugin. These
// Values are read at build time, since a Worker's runtime config is the one its build wrote, so the deploy sets them in
// The build
export const runtimeConfig: NonNullable<NuxtConfig["runtimeConfig"]> = {
  public: {
    baseUrl: process.env.BASE_URL ?? "",
    // The commit count of the source being built, so the version names the deployed commit with no read of GitHub at
    // Runtime. The deploy and the CI build both check out the full history, since a shallow clone counts one
    buildVersion: Number(execFileSync("git", ["rev-list", "--count", "HEAD"], { encoding: "utf8" })),
    // An unset value is the empty string, so the key is in place for the build to fill
    facebook: { clientId: process.env.FACEBOOK_CLIENT_ID ?? "" },
    hostedAssets: { baseUrl: getHostedAssetOrigin() },
    publicAssets: { baseUrl: process.env.PUBLIC_ASSETS_BASE_URL ?? "" },
    vapid: { publicKey: process.env.VAPID_PUBLIC_KEY ?? "" },
  },
};
