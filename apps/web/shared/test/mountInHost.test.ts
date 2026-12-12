import type { ComponentMountingOptions } from "@vue/test-utils";
import type { Component } from "vue";

import { mount } from "@vue/test-utils";
import { describe } from "vitest";
import { defineComponent, getCurrentInstance, h } from "vue";

// A component mounted by `mount` under a virtual-DOM host, so a suite works whether the component compiles as virtual DOM
// or as Vapor. The released test utilities read a mounted root's setup state and walk its subtree, which a Vapor component
// has neither of, so the component is the host's child and never its root. The host takes the mount's props, attrs and
// listeners as attrs and hands them on, reading them at render so a `setProps` reaches the child, and its root is an
// element, since a Vapor child has no subtree for the utilities to walk
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the host once @vue/test-utils can mount a Vapor root
export const mountInHost = <TComponent extends Component>(
  component: TComponent,
  options?: ComponentMountingOptions<TComponent>,
) => {
  const host = defineComponent({
    inheritAttrs: false,
    setup: (_props, { slots }) => {
      const instance = getCurrentInstance();
      return () => h("div", [h(component, { ...instance?.attrs }, slots)]);
    },
  });
  return mount(host, options);
};

describe.todo("mountInHost");
