import type { NuxtConfig } from "nuxt/schema";

import { describe, expect, test } from "vitest";

// The augmentation of `h3/rules` ships with the module's own file, so the test loads it through the module
// oxlint-disable-next-line import/no-unassigned-import -- limit: the import exists for the augmentation, not a binding
import "#src/module";

describe("route rules security key", () => {
  test("a consumer's typed routeRules entry accepts the security key", () => {
    expect.hasAssertions();

    const routeRules: NuxtConfig["routeRules"] = { "/admin/**": { security: { nonce: false } } };

    expect(routeRules).toStrictEqual({ "/admin/**": { security: { nonce: false } } });
  });

  test("a security key with an option the module does not have is refused", () => {
    expect.hasAssertions();

    // @ts-expect-error the module has no option named `bogus`
    const routeRules: NuxtConfig["routeRules"] = { "/admin/**": { security: { bogus: true } } };

    expect(routeRules).toStrictEqual({ "/admin/**": { security: { bogus: true } } });
  });
});
