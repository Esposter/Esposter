import type { Rule } from "@oxlint/plugins";

import { checkIsOriginless } from "#src/services/oxlint/postMessage/checkIsOriginless";
import { checkIsWindowReceiver } from "#src/services/oxlint/postMessage/checkIsWindowReceiver";
import { TARGET_ORIGIN_MESSAGE } from "#src/services/oxlint/postMessage/constants";
import { defineRule } from "@oxlint/plugins";

// Reports a `postMessage` call on a window that names no target origin. The stock rule reports a worker's call too,
// Since it reads only the argument count, so this one reads the receiver as well
export const requireWindowTargetOrigin: Rule = defineRule({
  create(context) {
    return {
      CallExpression(node) {
        const { callee } = node;
        if (
          callee.type === "MemberExpression" &&
          !callee.computed &&
          callee.property.type === "Identifier" &&
          callee.property.name === "postMessage" &&
          checkIsWindowReceiver(callee.object) &&
          checkIsOriginless(node)
        )
          context.report({ message: TARGET_ORIGIN_MESSAGE, node });
      },
    };
  },
  meta: { type: "problem" },
});
