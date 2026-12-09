// @vitest-environment nuxt
import { mount } from "@vue/test-utils";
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

    const VaporRoot = defineVaporComponent({
      setup: () => {
        const root = template("<div></div>")();
        insert(createComponent(VdomMessage), root);
        return root;
      },
    });
    const container = document.createElement("div");
    createVaporApp(VaporRoot).use(vaporInteropPlugin).mount(container);

    expect(container.querySelector("b")?.textContent).toBe("vdom");
  });
});
