import type { VueWrapper } from "@vue/test-utils";

import { assert, describe } from "vitest";

export const readDescribedByTexts = (component: VueWrapper): string[] => {
  const describedBy = component.get('[role="combobox"]').attributes("aria-describedby");
  assert.exists(describedBy);

  return describedBy.split(" ").map((id) => component.get(`[id="${id}"]`).text());
};

describe.todo("readDescribedByTexts");
