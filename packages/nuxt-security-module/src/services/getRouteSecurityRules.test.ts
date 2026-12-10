import type { SecurityRules } from "#src/models/SecurityRules";

import { DEV_SERVER_URL } from "#src/constants.test";
import { getDefaultModuleOptions } from "#src/services/getDefaultModuleOptions";
import { getRouteSecurityRules } from "#src/services/getRouteSecurityRules";
import { describe, expect, test } from "vitest";

describe(getRouteSecurityRules, () => {
  const ROUTE = "/api/**";
  const REQUEST_SIZE_LIMITER = { maxRequestSizeInBytes: 1 };
  const options = getDefaultModuleOptions(false, DEV_SERVER_URL, false);

  test("a route rule's security key is kept under its route, and a route with none adds no entry", () => {
    expect.hasAssertions();

    expect(
      getRouteSecurityRules({ "/": {}, [ROUTE]: { security: { requestSizeLimiter: REQUEST_SIZE_LIMITER } } }, options),
    ).toStrictEqual({ [ROUTE]: { requestSizeLimiter: REQUEST_SIZE_LIMITER } });
  });

  test("a key the module does not have is refused in a route rule, naming the route it is on", () => {
    expect.hasAssertions();

    const security = { basicAuth: { name: "name", pass: "pass" } } as SecurityRules;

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
