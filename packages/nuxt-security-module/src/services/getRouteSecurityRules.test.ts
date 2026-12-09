import type { SecurityRules } from "#src/models/SecurityRules";

import { getDefaultModuleOptions } from "#src/services/getDefaultModuleOptions";
import { getRouteSecurityRules } from "#src/services/getRouteSecurityRules";
import { describe, expect, test } from "vitest";

describe(getRouteSecurityRules, () => {
  const DEV_SERVER_URL = "http://localhost:3000";
  const ROUTE = "/api/**";
  const REQUEST_SIZE_LIMITER = { maxRequestSizeInBytes: 10_000_000 };
  const options = getDefaultModuleOptions(false, DEV_SERVER_URL, false);

  test("a route rule's security key is kept under its route, and a route with none adds no entry", () => {
    expect.hasAssertions();

    expect(
      getRouteSecurityRules({ "/": {}, [ROUTE]: { security: { requestSizeLimiter: REQUEST_SIZE_LIMITER } } }, options),
    ).toStrictEqual({ [ROUTE]: { requestSizeLimiter: REQUEST_SIZE_LIMITER } });
  });

  test("a key the module does not have is refused in a route rule, naming the route it is on", () => {
    expect.hasAssertions();

    const security = { basicAuth: { name: "user", pass: "secret" } } as SecurityRules;

    expect(() => getRouteSecurityRules({ [ROUTE]: { security } }, options)).toThrowErrorMatchingInlineSnapshot(
      `[TypeError: nuxt-security-module: route /api/**: (options): Unrecognized key: "basicAuth"]`,
    );
  });

  test("a route's option that breaks its schema is refused with the route it is on", () => {
    expect.hasAssertions();

    const security = { requestSizeLimiter: { maxRequestSizeInBytes: 0 } };

    expect(() => getRouteSecurityRules({ [ROUTE]: { security } }, options)).toThrowErrorMatchingInlineSnapshot(
      `[TypeError: nuxt-security-module: route /api/**: requestSizeLimiter.maxRequestSizeInBytes: must be more than zero bytes]`,
    );
  });
});
