// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { describe, expect, test } from "vitest";
import { defineComponent, h } from "vue";

// The helper's own behaviour, in a suite nothing imports. A helper's `.test.ts` cannot carry a suite: every suite
// That imports the helper would run it
describe(mountSuspendedInHost, () => {
  const Probe = defineComponent({
    props: { label: { required: true, type: String } },
    setup:
      (props, { slots }) =>
      () =>
        h("p", [props.label, slots.default?.()]),
  });

  test("hands the mount's props and default slot to the component", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(Probe, { props: { label: "a" }, slots: { default: () => "b" } });

    expect(wrapper.get("p").text()).toBe("ab");
  });

  test("hands the mount's attrs to the component's root element", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(Probe, { attrs: { "data-label": "a" }, props: { label: "a" } });

    expect(wrapper.get("p").attributes("data-label")).toBe("a");
  });

  test("hands a later setProps to the component", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(Probe, { props: { label: "a" }, slots: { default: () => "b" } });
    await wrapper.setProps({ label: "c" });

    expect(wrapper.get("p").text()).toBe("cb");
  });
});
