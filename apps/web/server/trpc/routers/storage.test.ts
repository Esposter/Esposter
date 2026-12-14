import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { userObjectCalls } from "#server/composables/realtime/userObjectCalls.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { createSavedWebpage } from "#server/trpc/routers/createSavedWebpage.test";
import { trpcRouter } from "#server/trpc/routers/index";
import { setupResourceSuite } from "#server/trpc/routers/setupResourceSuite.test";
import { StorageTier } from "@esposter/db-schema";
import { afterEach, beforeAll, describe, expect, test } from "vitest";

describe("storageRouter", () => {
  const { getCaller } = setupResourceSuite(trpcRouter);
  let caller: DecorateRouterRecord<TRPCRouter["_def"]["procedures"]>;
  const name = "name";

  beforeAll(() => {
    caller = getCaller();
  });

  afterEach(() => {
    userObjectCalls.length = 0;
  });

  test("readUsage reads the initial storage usage for the authed user", async () => {
    expect.hasAssertions();

    const { storageBytesUsed, storageTier } = await caller.storage.readUsage();

    expect(storageBytesUsed).toBe(0);
    expect(storageTier).toBe(StorageTier.Free);
  });

  test("sends the updated storage usage to the owner's object when resource content is saved", async () => {
    expect.hasAssertions();

    await createSavedWebpage(caller, name);
    const user = await caller.storage.readUsage();

    // The exact figure is the serialized size of an empty editor, which moves with that model rather than with
    // The metering under test — so what is asserted is that the usage moved off zero
    expect(user.storageBytesUsed).toBeGreaterThan(0);
    expect(userObjectCalls.filter(({ method }) => method === "updateUsage")).toStrictEqual([
      { args: [user], method: "updateUsage", userId: getMockSession().user.id },
    ]);
  });
});
