import { RateLimiterType } from "#server/models/rateLimiter/RateLimiterType";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { createCallerFactory, publicProcedure, router } from "#server/trpc/index";
import { getAuthedMiddleware } from "#server/trpc/middleware/getAuthedMiddleware";
import { describe, expect, test } from "vitest";

describe(getAuthedMiddleware, () => {
  const testRouter = router({
    ping: publicProcedure.use(getAuthedMiddleware(RateLimiterType.Standard)).query<boolean>(() => true),
  });
  const createTestCaller = createCallerFactory(testRouter);

  // The one code a missing session is refused with, which errorLink answers by sending the caller to login
  test("refuses a caller with no session as UNAUTHORIZED", async () => {
    expect.hasAssertions();

    await expect(createTestCaller(await createMockContext(null)).ping()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: UNAUTHORIZED]`,
    );
  });
});
