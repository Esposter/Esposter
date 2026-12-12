import type { Component } from "vue";

import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe } from "vitest";
import { defineComponent, getCurrentInstance, h, ref } from "vue";

// A component mounted by `mountSuspended` under a virtual-DOM host, so a suite works whether the component compiles as
// virtual DOM or as Vapor. The released test utilities read a mounted root's setup state and walk its subtree, which a
// Vapor component has neither of, so the component is the host's child and never its root. The host takes the mount's
// props, attrs and slots as attrs and slots and hands them on, the same shape `packages/vue-phaserjs`'s `mountInHost`
// uses. Its root is an element, since a Vapor child has no subtree for the utilities to walk
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the host once @vue/test-utils can mount a Vapor root
// @TODO: https://github.com/nuxt/test-utils/issues/1912 — and once mountSuspended accepts a Vapor root
export const mountSuspendedInHost = (
  component: Component,
  options?: Parameters<typeof mountSuspended<Component>>[1],
) => {
  const host = defineComponent({
    inheritAttrs: false,
    setup: (_props, { slots }) => {
      // The attrs the setup context hands over belong to the mount's wrapper, which a setProps never reaches: mountSuspended
      // clones this host and renders the clone with the props and setProps it owns, so the host reads the clone's own attrs
      const instance = getCurrentInstance();
      return () => h("div", [h(component, { ...instance?.attrs }, slots)]);
    },
  });
  return mountSuspended<Component>(host, options);
};

// A parent owns the prop, so a change to the ref reaches the component as its re-render. The ref is returned
export const mountWithParentProp = async (
  component: Component,
  props: Record<string, unknown>,
  name: string,
  initial: string,
) => {
  const owned = ref(initial);
  await mountSuspendedInHost(defineComponent({ render: () => h(component, { ...props, [name]: owned.value }) }), {
    attachTo: document.body,
  });
  return owned;
};

describe.todo("mountSuspendedInHost");
