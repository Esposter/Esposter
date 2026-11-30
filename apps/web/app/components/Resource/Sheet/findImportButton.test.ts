import type { VueWrapper } from "@vue/test-utils";

import { assert, describe } from "vitest";

// The Import button of the import dialog and the preview, which the dialog's footer draws
export const findImportButton = (wrapper: VueWrapper) => {
  const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
  assert.exists(importButton);
  return importButton;
};

describe.todo("findImportButton");
