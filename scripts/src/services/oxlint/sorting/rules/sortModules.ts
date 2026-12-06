import type { Rule } from "@oxlint/plugins";

import { reportModuleBody } from "#src/services/oxlint/sorting/rules/sortModules/reportModuleBody";
import { defineRule } from "@oxlint/plugins";

const sortModules: Rule = defineRule({
  create(context) {
    return {
      Program(program) {
        reportModuleBody(context, program.body);
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortModules;
