import type { NuxtConfig } from "nuxt/schema";

import { SITE_DESCRIPTION } from "#configuration/constants";

import { SITE_NAME } from "../../../packages/shared/src/services/app/constants.ts";

// The one hostname nuxt-site-config refuses as a site url, and the one BASE_URL always carries locally
const LOCALHOST_HOSTNAME = "localhost";
const BASE_URL = process.env.BASE_URL ?? "";
// Only a canonical public origin belongs here, and locally there is none — the module resolves the origin from
// The request instead, so an empty url costs nothing (its config stack drops "" exactly like an absent key).
// Handing it localhost is what its validator rejects, and it rejects for anything that is not `nuxt dev` —
// Typecheck, build and prepare all count — so a local .env warns on every one of them
export const site: NonNullable<NuxtConfig["site"]> = {
  description: SITE_DESCRIPTION,
  name: SITE_NAME,
  url: URL.parse(BASE_URL)?.hostname === LOCALHOST_HOSTNAME ? "" : BASE_URL,
};
