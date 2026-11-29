import { IMMUTABLE_CACHE_CONTROL, routeRules } from "#configuration/routeRules";
import { BUILD_FILE_EMBEDDER_POLICY } from "#shared/services/app/constants";
import { describe, expect, test } from "vitest";

describe("routeRules", () => {
  // A dedicated worker's script is refused unless its response carries the embedder policy its page sends. The build's
  // Scripts are served from the static assets, which never reach the Worker's request hook, so the policy is a route
  // Rule
  test("serves the build's folder under the embedder policy its pages send", () => {
    expect.hasAssertions();

    expect(routeRules["/_nuxt/:file"]?.headers).toStrictEqual({
      "cache-control": IMMUTABLE_CACHE_CONTROL,
      "Cross-Origin-Embedder-Policy": BUILD_FILE_EMBEDDER_POLICY,
      "X-Robots-Tag": "noindex",
    });
  });
});
