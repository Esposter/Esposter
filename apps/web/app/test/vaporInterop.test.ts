// @vitest-environment nuxt
import type { VaporComponent } from "vue";

import { config, mount } from "@vue/test-utils";
import { describe, expect, test } from "vitest";
import {
  createComponent,
  createVaporApp,
  defineComponent,
  defineVaporComponent,
  h,
  insert,
  template,
  vaporInteropPlugin,
} from "vue";

// A Vapor component written as a plain function, with no `<script setup vapor>` marker: the interop is what is under
// test, and a compiled SFC would add the compiler to it
const VaporMessage = defineVaporComponent({ setup: () => template("<p>vapor</p>")() });

const VdomMessage = defineComponent({ render: () => h("b", "vdom") });

describe("vaporInteropPlugin", () => {
  test("a Vapor component renders inside a virtual-DOM tree", () => {
    expect.hasAssertions();

    const wrapper = mount(defineComponent({ render: () => h("main", [h(VaporMessage)]) }));

    expect(wrapper.find("p").text()).toBe("vapor");
  });

  test("a virtual-DOM component renders inside a Vapor app", () => {
    expect.hasAssertions();

    // Vue types a Vapor child as a `VaporComponent`; a virtual-DOM component is one at run time, through the interop plugin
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
  // put back after it. Without it the renderer finds no Vapor interface for the component and the mount throws. The
  // test sits last, so no other test runs without the plugin
  test("a Vapor component fails to render without the interop plugin", () => {
    expect.hasAssertions();

    const pluginIndex = config.global.plugins.indexOf(vaporInteropPlugin);
    expect(pluginIndex).not.toBe(-1);
    config.global.plugins.splice(pluginIndex, 1);
    const mountWithoutInterop = () => mount(defineComponent({ render: () => h("main", [h(VaporMessage)]) }));

    expect(mountWithoutInterop).toThrow(TypeError);
    config.global.plugins.splice(pluginIndex, 0, vaporInteropPlugin);
  });
});
