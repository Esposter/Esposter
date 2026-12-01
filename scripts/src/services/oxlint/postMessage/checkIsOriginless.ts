import type { ESTree } from "@oxlint/plugins";

// The target origin is a `postMessage` call's second argument, so a call with fewer than two names none. A spread
// Argument may carry the origin, so a call that has one is not read as missing it
export const checkIsOriginless = ({ arguments: callArguments }: ESTree.CallExpression): boolean =>
  callArguments.length < 2 && callArguments.every((argument) => argument.type !== "SpreadElement");
