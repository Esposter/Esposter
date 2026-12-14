import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// What a person does to a form, done to the DOM it draws: the field is found by the label that names it. A test reads
// The result in the DOM or the store, so none of it reaches into a component's instance

export const setFieldValue = async (scope: Pick<VueWrapper, "findAll" | "get">, label: string, value: string) => {
  const labelElement = scope.findAll("label").find((element) => element.text().startsWith(label));
  if (!labelElement) throw new Error(`No field is labelled ${label}`);
  await scope.get(`[id="${labelElement.attributes("for")}"]`).setValue(value);
  await flushPromises();
};

describe.todo("setFieldValue");
