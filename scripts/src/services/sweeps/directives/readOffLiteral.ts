import type { Expression, Span } from "oxc-parser";

import { OFF_SEVERITY } from "#src/services/sweeps/directives/constants";

// The `"off"` that turns a rule off, written alone or as the first element of an array of options
export const readOffLiteral = (value: Expression): Span | undefined => {
  const literal = value.type === "ArrayExpression" ? value.elements[0] : value;
  return literal?.type === "Literal" && literal.value === OFF_SEVERITY ? literal : undefined;
};
