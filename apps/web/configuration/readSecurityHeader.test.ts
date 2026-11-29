import type { NuxtConfig } from "nuxt/schema";

import { describe } from "vitest";

// One header the security configuration sets, or undefined when the configuration sets none
export const readSecurityHeader = <
  Name extends keyof Exclude<NonNullable<NonNullable<NuxtConfig["security"]>["headers"]>, false>,
>(
  configuration: NonNullable<NuxtConfig["security"]>,
  name: Name,
) => (configuration.headers ? configuration.headers[name] || undefined : undefined);

describe.todo("readSecurityHeader");
