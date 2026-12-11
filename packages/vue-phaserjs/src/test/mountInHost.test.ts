import type { ComponentMountingOptions } from "@vue/test-utils";
import type { Component } from "vue";

import { mount } from "@vue/test-utils";
import { describe } from "vitest";
import { defineComponent, h } from "vue";

// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the host once @vue/test-utils can mount a Vapor root
// @vue/test-utils reads the mounted root's setup state from its virtual-DOM instance, which a Vapor component does not
// Have, so a Vapor component cannot be the root. It is rendered under a virtual-DOM host instead, which takes the
// Mount's props, listeners and slots as attrs and slots, and hands them on to the component. The host's root is an
// Element, since @vue/test-utils walks a root's subtree for its DOM nodes and a Vapor child has no subtree to walk
export const mountInHost = <TComponent extends Component>(
  component: TComponent,
  options?: ComponentMountingOptions<TComponent>,
) => {
  const host = defineComponent({
    inheritAttrs: false,
    setup:
      (_props, { attrs, slots }) =>
      () =>
        h("div", [h(component, attrs, slots)]),
  });
  return mount(host, options);
};

describe.todo("mountInHost");
