import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { assert, describe } from "vitest";

export const clickDialogButton = async (scope: Pick<VueWrapper, "findAll">, text: string) => {
  const button = scope.findAll('[role="alertdialog"] button').find((item) => item.text() === text);
  assert.exists(button);
  await button.trigger("click");
  await flushPromises();
};

describe.todo("clickDialogButton");
