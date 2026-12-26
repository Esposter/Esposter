// @vitest-environment nuxt
import type { Page, ResourceActivityInResource } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceActivityLog from "#src/components/Resource/ActivityLog.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useActivityStore } from "#src/store/resource/activity";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { ResourceActivityType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("resourceActivityLog", () => {
  const { trpcMsw } = setupMswTrpc();

  // The store outlives the blade, so reopening a resource's Activity re-reads with the last read's rows in hand — a
  // Skeleton over them hides what the reader was just looking at for the length of a round trip
  test("draws no skeleton over the rows while a re-read is out", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    const { promise: isReadReached, resolve: onReadReached } = Promise.withResolvers<void>();
    const data: Page<ResourceActivityInResource> = {
      items: [
        {
          apiKeyId: null,
          apiKeyName: "",
          createdAt: new Date(0),
          deletedAt: null,
          id: v7(),
          newName: null,
          oldName: null,
          publishVersion: null,
          resourceActivityType: ResourceActivityType.ContentSaved,
          resourceId,
          updatedAt: new Date(0),
          userId: v7(),
          version: 0,
        },
      ],
      nextCursor: "",
    };
    trpcMsw.resource.readActivities.query(async () => {
      onReadReached();
      await readGate;
      return data;
    });
    const wrapper = await mountSuspendedInHost(ResourceActivityLog, { props: { resourceId } });
    // Set on the route after the mount, which lands on its own route
    setRouteId(resourceId);
    const activityStore = useActivityStore();
    const { readItems } = activityStore;
    await readItems(() => Promise.resolve(data));
    // The mount's read leaves a turn later, so the claim is checked once it has actually reached the server
    await isReadReached;
    await nextTick();

    expect({ rows: wrapper.findAll("ul > li").length, skeletons: wrapper.findAll(".skeleton").length }).toStrictEqual({
      rows: 1,
      skeletons: 0,
    });

    releaseRead();
    await flushPromises();
  });
});
