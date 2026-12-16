import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe } from "vitest";

// A composable that binds commands or listeners for a surface's lifetime, mounted as that surface: its bindings live
// Until the returned wrapper unmounts, so a test can unmount it to check they are released
export const createMountedSurface = (composable: () => void) =>
  mountSuspended(
    defineComponent({
      render: () => h("div"),
      setup: () => {
        composable();
      },
    }),
  );

describe.todo("createMountedSurface");
