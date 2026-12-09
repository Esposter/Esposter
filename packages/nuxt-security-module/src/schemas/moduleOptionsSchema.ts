import type { ModuleOptions } from "#src/models/ModuleOptions";

import { corsHandlerOptionsSchema } from "#src/schemas/corsHandlerOptionsSchema";
import { requestSizeLimiterOptionsSchema } from "#src/schemas/requestSizeLimiterOptionsSchema";
import { securityHeadersSchema } from "#src/schemas/securityHeadersSchema";
import { ssgOptionsSchema } from "#src/schemas/ssgOptionsSchema";
import { z } from "zod";

// An unknown key is refused, so a misspelt option fails the build rather than being ignored
export const moduleOptionsSchema: z.ZodType<ModuleOptions> = z.strictObject({
  contentSecurityPolicyReportOnly: z.boolean(),
  corsHandler: z.union([corsHandlerOptionsSchema, z.literal(false)]),
  enabled: z.boolean(),
  headers: z.union([securityHeadersSchema, z.literal(false)]),
  hidePoweredBy: z.boolean(),
  nonce: z.boolean(),
  removeLoggers: z.boolean(),
  requestSizeLimiter: z.union([requestSizeLimiterOptionsSchema, z.literal(false)]),
  sri: z.boolean(),
  ssg: z.union([ssgOptionsSchema, z.literal(false)]),
  strict: z.boolean(),
});
