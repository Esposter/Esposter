// @vitest-environment nuxt
import type { Page, ResourceActivityInResource } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceActivityLog from "#src/components/Resource/ActivityLog.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useActivityStore } from "#src/store/resource/activity";
import { setRouteId } from "#src/util/router/setRouteId.test";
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
      items: [{ id: v7() } as ResourceActivityInResource],
      nextCursor: "",
    };
    trpcMsw.resource.readActivities.query(async () => {
      onReadReached();
      await readGate;
      return data;
    });
    // The row's component is stubbed: the read's fake activity carries no type for it to draw
    const wrapper = await mountSuspendedInHost(ResourceActivityLog, {
      global: { stubs: { ResourceActivityLogListItem: true } },
      props: { resourceId },
    });
    // Set on the route after the mount, which lands on its own route
    setRouteId(resourceId);
    const activityStore = useActivityStore();
    const { readItems } = activityStore;
    await readItems(() => Promise.resolve(data));
    // The mount's read leaves a turn later, so the claim is checked once it has actually reached the server
    await isReadReached;
    await nextTick();

    expect({
      rows: wrapper.findAll("resource-activity-log-list-item-stub").length,
      skeletons: wrapper.findAll(".skeleton").length,
    }).toStrictEqual({ rows: 1, skeletons: 0 });

    releaseRead();
    await flushPromises();
  });
});
