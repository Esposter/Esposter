import type { RateLimiterType } from "#server/models/rateLimiter/RateLimiterType";

import { publicProcedure } from "#server/trpc/index";
import { getAuthedMiddleware } from "#server/trpc/middleware/getAuthedMiddleware";
import { achievementPlugin } from "#server/trpc/plugins/achievementPlugin";

export const getAuthedProcedure = (rateLimiterType: RateLimiterType) =>
  /* oxlint-disable-next-line unicorn/prefer-spread -- limit: a builder's `.concat` merges a plugin, not an array */
  publicProcedure.use(getAuthedMiddleware(rateLimiterType)).concat(achievementPlugin);
