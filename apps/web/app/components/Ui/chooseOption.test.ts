import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// The select inside the scope is opened and the option carrying the value is clicked
export const chooseOption = async (scope: Pick<VueWrapper, "get">, value: string) => {
  await scope.get('[role="combobox"]').trigger("click");
  await flushPromises();
  await scope.get(`[role="option"][data-id="${value}"]`).trigger("click");
  await flushPromises();
};

describe.todo("chooseOption");
