import { CLOUDFLARE_INSIGHTS_URL, NUXT_IMAGE_ERROR_HANDLER } from "#configuration/constants";
import { getDependencyDirectory } from "#configuration/getDependencyDirectory";
import { readSecurityHeader } from "#configuration/readSecurityHeader.test";
import { R2_ENDPOINT } from "#configuration/security";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";

import { CloudflareEnvironment } from "../../../packages/db-schema/src/models/cloudflare/CloudflareEnvironment.ts";
import { HostedAssetOriginMap } from "../../../packages/db-schema/src/services/storage/HostedAssetOriginMap.ts";
import { IMAGE_STUDIO_ORIGIN } from "../../../packages/db-schema/src/services/storage/HuggingFaceRepository.ts";

// Imports the security config fresh, so each read sees the environment its test stubbed
const readSecurity = async () => {
  vi.resetModules();
  const { security } = await import("#configuration/security");
  return security;
};
const readContentSecurityPolicy = async () =>
  readSecurityHeader(await readSecurity(), (headers) => headers.contentSecurityPolicy || undefined);

describe("security", () => {
  const hostedOrigin = HostedAssetOriginMap[CloudflareEnvironment.Production];
  const hostedDevOrigin = HostedAssetOriginMap[CloudflareEnvironment.Development];
  const publicAssetsBaseUrl = "https://assets.esposter.com";
  // The image studio's model: its repository's host and the storage host each large file redirects to
  const imageStudioOrigins = [new URL(IMAGE_STUDIO_ORIGIN).origin, "https://*.cdn.hf.co"];

  // The app frames no page of its own by address: the page builder's canvas and the previews are `srcdoc` frames, which
  // Carry no response for either header to refuse
  test("lets no page frame the app", async () => {
    expect.hasAssertions();

    expect((await readContentSecurityPolicy())?.["frame-ancestors"]).toStrictEqual(["'none'"]);

    expect(readSecurityHeader(await readSecurity(), (headers) => headers.xFrameOptions)).toBe("DENY");
  });

  test("holds the hosts the app's fetches and media need", async () => {
    expect.hasAssertions();

    vi.stubEnv("PUBLIC_ASSETS_BASE_URL", publicAssetsBaseUrl);
    const contentSecurityPolicy = await readContentSecurityPolicy();

    expect(contentSecurityPolicy?.["connect-src"]).toStrictEqual(
      expect.arrayContaining([
        "'self'",
        "data:",
        "blob:",
        publicAssetsBaseUrl,
        R2_ENDPOINT,
        "https://*.realtime.cloudflare.com",
        "wss://*.realtime.cloudflare.com",
        hostedOrigin,
        ...imageStudioOrigins,
      ]),
    );
    expect(contentSecurityPolicy?.["media-src"]).toStrictEqual(
      expect.arrayContaining(["'self'", R2_ENDPOINT, publicAssetsBaseUrl, hostedOrigin, "blob:"]),
    );
    expect(contentSecurityPolicy?.["font-src"]).toStrictEqual(["'self'", hostedOrigin]);
  });

  test("lists the development hosts in a development build", async () => {
    expect.hasAssertions();

    vi.stubEnv("CLOUDFLARE_ENV", CloudflareEnvironment.Development);
    const contentSecurityPolicy = await readContentSecurityPolicy();

    expect(contentSecurityPolicy?.["connect-src"]).toStrictEqual(expect.arrayContaining([hostedDevOrigin]));
    expect(contentSecurityPolicy?.["font-src"]).toStrictEqual(["'self'", hostedDevOrigin]);
  });

  test("writes no unset host into a source list", async () => {
    expect.hasAssertions();

    vi.stubEnv("PUBLIC_ASSETS_BASE_URL", undefined);
    const contentSecurityPolicy = await readContentSecurityPolicy();

    expect(contentSecurityPolicy?.["connect-src"]).toStrictEqual([
      "'self'",
      "data:",
      "blob:",
      R2_ENDPOINT,
      hostedOrigin,
      ...imageStudioOrigins,
      "https://*.realtime.cloudflare.com",
      "wss://*.realtime.cloudflare.com",
      CLOUDFLARE_INSIGHTS_URL,
    ]);
    expect(contentSecurityPolicy?.["media-src"]).toStrictEqual(["'self'", R2_ENDPOINT, hostedOrigin, "blob:"]);
  });

  // The page blocks an inline handler its policy does not list, so the one NuxtImg renders is allowed by the hash of
  // Its exact text and nothing else
  test("allows the image error handler by its hash and no other inline handler", async () => {
    expect.hasAssertions();

    const contentSecurityPolicy = await readContentSecurityPolicy();
    const hash = createHash("sha256").update(NUXT_IMAGE_ERROR_HANDLER).digest("base64");

    expect(contentSecurityPolicy?.["script-src-attr"]).toStrictEqual(["'unsafe-hashes'", `'sha256-${hash}'`]);
  });

  // An upgrade that rewords the handler would leave the hash allowing nothing, and every image would log a violation
  test("the image module still renders the handler the policy allows", () => {
    expect.hasAssertions();

    const componentDirectory = join(getDependencyDirectory("@nuxt/image"), "runtime/components");

    for (const component of ["NuxtImg", "NuxtPicture"])
      expect(readFileSync(join(componentDirectory, `${component}.vue`), "utf8")).toContain(NUXT_IMAGE_ERROR_HANDLER);
  });
});
