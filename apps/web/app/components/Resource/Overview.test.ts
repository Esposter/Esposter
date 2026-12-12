// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { SnapshotChannelDefinitionMap } from "#shared/services/resource/SnapshotChannelDefinitionMap";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceOverview from "#src/components/Resource/Overview.vue";
import UiSkeleton from "#src/components/Ui/Skeleton.vue";
import { SnapshotChannel } from "@esposter/db-schema";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe("resourceOverview", () => {
  // The related resources read the link index on mount, and nothing here is about them
  const global = { stubs: { ResourceRelatedResources: true } };

  beforeEach(() => {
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
      global,
      props: { isPending: true, resource: createResourceListItem() },
    });

    expect(wrapper.findComponent(UiSkeleton).exists()).toBe(false);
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
      global,
      props: { isPending: false, resource: createResourceListItem({ revisionTakenAt, revisionVersion: 1 }) },
    });

    expect(wrapper.text().includes("Restore point available")).toBe(isAvailable);
  });
});
