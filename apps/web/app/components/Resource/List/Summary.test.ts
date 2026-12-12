// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceListSummary from "#src/components/Resource/List/Summary.vue";
import UiSkeleton from "#src/components/Ui/Skeleton.vue";
import { ResourceType } from "@esposter/db-schema";
import { describe, expect, test } from "vitest";

describe("resourceListSummary", () => {
  // A filter change re-reads the counts with the last read's cards still in hand — a skeleton over them hides what
  // The reader was just looking at for the length of a round trip
  test("draws no skeleton over the counts while a re-read is out", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceListSummary, {
      props: { counts: [{ count: 0, type: ResourceType.Sheet }], error: "", isPending: true },
    });

    expect(wrapper.findComponent(UiSkeleton).exists()).toBe(false);
  });
});
