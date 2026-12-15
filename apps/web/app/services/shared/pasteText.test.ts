import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// The text is pasted into the editor, which takes it at the caret as a reader's paste does
export const pasteText = async (component: Pick<VueWrapper, "get">, text: string) => {
  const paste = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(paste, "clipboardData", {
    value: { files: [], getData: (format: string) => (format === "text/plain" ? text : "") },
  });
  component.get(".ProseMirror").element.dispatchEvent(paste);
  await flushPromises();
};

describe.todo("pasteText");
