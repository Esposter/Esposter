import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// The menu opens from the keyboard, as the overflow menu's own test opens it, and its rows are returned once it is open
export const openVisualMenu = async (wrapper: VueWrapper) => {
  await wrapper.get('[aria-label="Visual actions"]').trigger("keydown", { key: "ArrowDown" });
  await flushPromises();
  return wrapper.findAll('[role^="menuitem"]');
};

describe.todo("openVisualMenu");
