import type { VueWrapper } from "@vue/test-utils";

import { describe } from "vitest";

// The field a label names, found through the `for` its label points at
export const getFieldByLabel = (component: VueWrapper, label: string) => {
  const id = component
    .findAll("label")
    .find((item) => item.text() === label)
    ?.attributes("for");
  return component.get(`[id="${id}"]`);
};

describe.todo("getFieldByLabel");
