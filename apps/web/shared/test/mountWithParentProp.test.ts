import type { Component } from "vue";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { describe } from "vitest";
import { defineComponent, h, ref } from "vue";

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

describe.todo("mountWithParentProp");
