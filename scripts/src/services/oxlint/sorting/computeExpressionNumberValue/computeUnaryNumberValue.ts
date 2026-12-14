import type { ESTree } from "@oxlint/plugins";

export const computeUnaryNumberValue = (operator: ESTree.UnaryOperator, argument: number): number | undefined => {
  switch (operator) {
    case "-":
      return -argument;
    case "+":
      return argument;
    case "~":
      return ~argument;
    default:
      return undefined;
  }
};
