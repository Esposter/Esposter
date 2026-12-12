// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceServiceMenu from "#src/components/Resource/ServiceMenu.vue";
import { takeOne } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

describe("resourceServiceMenu", () => {
  test("renders nothing until it is opened", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceServiceMenu, { props: { modelValue: false } });

    expect(component.find("nav").exists()).toBe(false);
  });

  // The menu is navigation and nothing else, so the entry that was picked is also what closes it — leaving it open
  // Would sit over the page it just navigated to
  test("closes itself on the entry that was picked", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(isOpen: boolean) => void>();
    const component = await mountSuspendedInHost(ResourceServiceMenu, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { modelValue: true },
    });
    await takeOne(component.findAll("nav a")).trigger("click");

    expect(onUpdate.mock.calls).toStrictEqual([[false]]);
  });
});
