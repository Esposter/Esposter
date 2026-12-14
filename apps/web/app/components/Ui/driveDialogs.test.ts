import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { assert, describe } from "vitest";

// A confirm dialog is read and driven through the DOM it draws. One drawn outside the mounted wrapper is scoped with
// `new DOMWrapper(document.body)`

export const getDialogTitle = (scope: Pick<VueWrapper, "get">) => {
  const dialog = scope.get('[role="alertdialog"]');
  return scope.get(`[id="${dialog.attributes("aria-labelledby")}"]`).text();
};

export const clickDialogButton = async (scope: Pick<VueWrapper, "findAll">, text: string) => {
  const button = scope.findAll('[role="alertdialog"] button').find((item) => item.text() === text);
  assert.exists(button);
  await button.trigger("click");
  await flushPromises();
};

describe.todo("driveDialogs");
