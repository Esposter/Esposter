import type { Component } from "vue";

import { mount } from "@vue/test-utils";
import { describe } from "vitest";
import { defineComponent, h, useAttrs } from "vue";

// A component mounted by `mount` under a virtual-DOM host, so a suite works whether the component
// Compiles as virtual DOM or as Vapor. The released test utilities read a mounted root's setup state
// And walk its subtree, which a Vapor component has neither of, so the component is the host's child
// And never its root. The host takes the mount's props, attrs and listeners as attrs and hands them on,
// Reading them at render so a `setProps` reaches the child, and its root is an element, since a Vapor
// Child has no subtree for the utilities to walk
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the host once @vue/test-utils can mount a Vapor root
// Generic over its own type, so a generic component's typed slots and props reach the mount's options
export const mountInHost = <TComponent extends object>(
  component: TComponent,
  options?: Parameters<typeof mount<TComponent>>[1],
) => {
  const host = defineComponent({
    inheritAttrs: false,
    setup: (_props, { slots }) => {
      const attrs = useAttrs();
      return () => h("div", [h(component as Component, { ...attrs }, slots)]);
    },
  });
  return mount(host, options);
};

describe.todo("mountInHost");
