import type { VueWrapper } from "@vue/test-utils";

import { describe } from "vitest";

// A confirm dialog is read and driven through the DOM it draws. One drawn outside the mounted wrapper is scoped with
// `new DOMWrapper(document.body)`

export const getDialogTitle = (scope: Pick<VueWrapper, "get">) => {
  const dialog = scope.get('[role="alertdialog"]');
  return scope.get(`[id="${dialog.attributes("aria-labelledby")}"]`).text();
};

describe.todo("getDialogTitle");
