import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// A file is picked through the input the browser would fill
export const chooseFile = async (scope: Pick<VueWrapper, "get">, file: File) => {
  const input = scope.get<HTMLInputElement>('input[type="file"]');
  Object.defineProperty(input.element, "files", { configurable: true, value: [file] });
  await input.trigger("change");
  await flushPromises();
};

describe.todo("chooseFile");
