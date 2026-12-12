// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceLinkSelect from "#src/components/Resource/Link/Select.vue";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { getMissingResourceMessage } from "#src/services/resource/getMissingResourceMessage";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("resourceLinkSelect", () => {
  // Its lowercase differs from it, so a deleted toLowerCase() fails the message assertion
  const label = "A";
  const items = [{ meaning: UiIconMeaning.Email, title: "", value: v7() }];

  // A deleted or binned resource drops out of the owner's list while the program still holds its id
  test("says a binding whose resource is gone can't be found", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceLinkSelect, {
      props: { label, modelValue: v7(), resources: { items, nextCursor: "" } },
    });

    expect(wrapper.find("[role='alert']").text()).toBe(getMissingResourceMessage("a"));
  });

  // Before the list is read every binding would look missing, and past the read cap the bound one may be among those
  // The read left out
  test.each([
    ["before the resources are read", undefined],
    ["past the read cap", { items, nextCursor: v7() }],
  ])("claims nothing %s", async (_title, resources) => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceLinkSelect, { props: { label, modelValue: v7(), resources } });

    expect(wrapper.find("[role='alert']").exists()).toBe(false);
  });
});
