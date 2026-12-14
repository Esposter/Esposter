import type { ESTree } from "@oxlint/plugins";

export const computeBinaryNumberValue = (
  operator: ESTree.BinaryOperator,
  left: number,
  right: number,
): number | undefined => {
  switch (operator) {
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "**":
      return left ** right;
    case "/":
      return left / right;
    case "&":
      return left & right;
    case "%":
      return left % right;
    case "^":
      return left ^ right;
    case "+":
      return left + right;
    case "<<":
      return left << right;
    case ">>":
      return left >> right;
    case "|":
      return left | right;
    default:
      return undefined;
  }
};
