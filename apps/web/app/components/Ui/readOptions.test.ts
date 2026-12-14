import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// The select inside the scope is opened as a person opens it, and its options are read off the list it opens:
// Each is taken as its title and the value it carries
export const readOptions = async (scope: Pick<VueWrapper, "findAll" | "get">, selector = '[role="combobox"]') => {
  await scope.get(selector).trigger("click");
  await flushPromises();
  return scope
    .findAll('[role="option"]')
    .map((option) => ({ title: option.text(), value: option.attributes("data-id") }));
};

describe.todo("readOptions");
