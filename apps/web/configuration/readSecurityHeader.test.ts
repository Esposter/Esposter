import type { NuxtConfig } from "nuxt/schema";

import { describe } from "vitest";

// What the callback reads off the security configuration's headers, or undefined when the configuration sets none.
// The callback reads its header on the concrete headers type, where the `false` deny flag narrows away.
export const readSecurityHeader = <Header>(
  configuration: NonNullable<NuxtConfig["security"]>,
  readHeader: (headers: Exclude<NonNullable<NonNullable<NuxtConfig["security"]>["headers"]>, false>) => Header,
): Header | undefined => (configuration.headers ? readHeader(configuration.headers) : undefined);

describe.todo("readSecurityHeader");
