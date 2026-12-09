// @vitest-environment nuxt
import type { VaporComponent } from "vue";

import { config, mount } from "@vue/test-utils";
import { describe, expect, test } from "vitest";
import { createComponent, createVaporApp, defineVaporComponent, insert, template, vaporInteropPlugin } from "vue";

describe("vaporInteropPlugin", () => {
  // A Vapor component written as a plain function, with no `<script setup vapor>` marker: the interop is what is under
  // Test, and a compiled SFC would add the compiler to it
  const VaporMessage = defineVaporComponent({ setup: () => template("<p>vapor</p>")() });
  const VdomMessage = defineComponent({ render: () => h("b", "vdom") });

  test("a Vapor component renders inside a virtual-DOM tree", () => {
    expect.hasAssertions();

    const wrapper = mount(defineComponent({ render: () => h("main", [h(VaporMessage)]) }));

    expect(wrapper.find("p").text()).toBe("vapor");
  });

  test("a virtual-DOM component renders inside a Vapor app", () => {
    expect.hasAssertions();

    // Vue types a Vapor child as a `VaporComponent`, and a virtual-DOM component is one at run time through the
    // Interop plugin
    const VdomChild = VdomMessage as unknown as VaporComponent;
    const VaporRoot = defineVaporComponent({
      setup: () => {
        const root = document.createElement("div");
        insert(createComponent(VdomChild), root);
        return root;
      },
    });
    const container = document.createElement("div");
    createVaporApp(VaporRoot).use(vaporInteropPlugin).mount(container);

    expect(container.querySelector("b")?.textContent).toBe("vdom");
  });

  // The setup file installs the plugin on every mount, so it is taken out of the global plugins for this one mount and
  // Put back after it. Without it the renderer finds no Vapor interface for the component and the mount throws. The
  // Test sits last, so no other test runs without the plugin
  test("a Vapor component fails to render without the interop plugin", () => {
    expect.hasAssertions();

    const pluginIndex = config.global.plugins.indexOf(vaporInteropPlugin);

    expect(pluginIndex).not.toBe(-1);

    config.global.plugins = config.global.plugins.toSpliced(pluginIndex, 1);

    expect(() =>
      mount(defineComponent({ render: () => h("main", [h(VaporMessage)]) })),
    ).toThrowErrorMatchingInlineSnapshot(`[TypeError: Cannot read properties of undefined (reading 'mount')]`);

    config.global.plugins = config.global.plugins.toSpliced(pluginIndex, 0, vaporInteropPlugin);
  });
});
