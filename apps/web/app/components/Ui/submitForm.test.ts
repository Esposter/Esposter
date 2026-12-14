import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// The form is submitted as the browser does on Enter or its submit button: the form's own checks run, and it goes
// Through only when every field passes
export const submitForm = async (scope: Pick<VueWrapper, "get">) => {
  await scope.get("form").trigger("submit");
  await flushPromises();
};

describe.todo("submitForm");
