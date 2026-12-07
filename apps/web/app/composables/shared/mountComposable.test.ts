import type { ShallowUnwrapRef } from "vue";

import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe } from "vitest";

// A composable composed inside a mounted component, for the ones that bind to a surface's lifetime. Its result is
// Handed back as the composable returned it, refs unwrapped, so a test reads it directly and never reaches into the
// Component's instance
export const mountComposable = async <T extends object>(composable: () => T) => {
  let result: ShallowUnwrapRef<T> | undefined;
  const wrapper = await mountSuspended(
    defineComponent({
      render: () => h("div"),
      setup: () => {
        result = proxyRefs(composable());
      },
    }),
  );
  if (!result) throw new Error("The composable did not run");
  return { result, wrapper };
};

describe.todo("mountComposable");
