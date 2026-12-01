import type { ESTree } from "@oxlint/plugins";

import { WINDOW_RECEIVER_NAMES } from "#src/services/oxlint/postMessage/constants";

// Whether a `postMessage` call's receiver is one the DOM names as a window: a bare name such as `window` or `parent`,
// Or a property such as `frame.contentWindow`. A receiver of any other name, a worker's or a port's, is not a window
export const checkIsWindowReceiver = (receiver: ESTree.Node): boolean => {
  if (receiver.type === "Identifier") return WINDOW_RECEIVER_NAMES.has(receiver.name);
  return (
    receiver.type === "MemberExpression" &&
    !receiver.computed &&
    receiver.property.type === "Identifier" &&
    WINDOW_RECEIVER_NAMES.has(receiver.property.name)
  );
};
