import type { Rule } from "@oxlint/plugins";

import { checkIsTodoSuite } from "#src/services/oxlint/testing/checkIsTodoSuite";
import {
  CONSTANTS_NAME_REGEX,
  HELPER_FILE_REGEX,
  ONE_HELPER_EXPORT_MORE_MESSAGE,
  ONE_HELPER_EXPORT_WRONG_NAME_MESSAGE,
} from "#src/services/oxlint/testing/constants";
import { getExportedValueNames } from "#src/services/oxlint/testing/getExportedValueNames";
import { defineRule } from "@oxlint/plugins";

// The test-helper-files convention: a helper-only `.test.ts` or `.bench.ts` (one ending in a top-level `describe.todo`)
// Exports one value, named after its file. A file whose name ends in `constants` is the shared fixture home, exempt.
export const oneHelperExport: Rule = defineRule({
  create(context) {
    return {
      "Program:exit"(node) {
        const name = HELPER_FILE_REGEX.exec(context.filename)?.groups?.name;
        if (name === undefined || CONSTANTS_NAME_REGEX.test(name) || !node.body.some(checkIsTodoSuite)) return;

        const exportedNames = node.body.flatMap(getExportedValueNames);
        if (exportedNames.length > 1) context.report({ message: ONE_HELPER_EXPORT_MORE_MESSAGE, node });
        else if (exportedNames.length === 1 && exportedNames[0] !== name)
          context.report({ message: ONE_HELPER_EXPORT_WRONG_NAME_MESSAGE, node });
      },
    };
  },
  meta: { type: "suggestion" },
});
