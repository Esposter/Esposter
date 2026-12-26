// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { SnapshotChannelDefinitionMap } from "#shared/services/resource/SnapshotChannelDefinitionMap";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceOverview from "#src/components/Resource/Overview.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { SnapshotChannel } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe("resourceOverview", () => {
  const { trpcMsw } = setupMswTrpc();

  beforeEach(() => {
    trpcMsw.resource.readResourceReferences.query(() => ({
      consumers: [],
      dependencies: [],
      missingDependencyCount: 0,
    }));
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // The blade mounts only over a resource already read, so a Refresh re-reads with its essentials in hand — a
  // Skeleton over them hides what the reader was just looking at for the length of a round trip
  test("draws no skeleton over the essentials while the resource is re-read", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceOverview, {
      props: { isPending: true, resource: createResourceListItem() },
    });
    await flushPromises();

    expect(wrapper.find(".skeleton").exists()).toBe(false);
  });

  // Every revision expires with its age while the counter never goes back down, so a resource untouched past the age
  // Has nothing left to return to and must not say it does
  test.each([
    ["claims a restore point while the newest revision is within its age", 1, true],
    ["claims none once the newest revision has expired", -1, false],
  ])("%s", async (_title, direction, isAvailable) => {
    expect.hasAssertions();

    const { maxAgeMs } = SnapshotChannelDefinitionMap[SnapshotChannel.Revisions];
    const revisionTakenAt = new Date(-maxAgeMs + direction * maxAgeMs * 0.5);
    const wrapper = await mountSuspendedInHost(ResourceOverview, {
      props: { isPending: false, resource: createResourceListItem({ revisionTakenAt, revisionVersion: 1 }) },
    });
    await flushPromises();

    expect(wrapper.text().includes("Restore point available")).toBe(isAvailable);
  });
});
