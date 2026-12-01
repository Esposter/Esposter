import type { Expression } from "oxc-parser";

import { InvalidOperationError, Operation } from "@esposter/shared";

// The text a message is written as: a string literal, or a name the file binds to one. Anything else cannot be read
export const readMessageText = (path: string, message: Expression, constants: Map<string, string>): string => {
  if (message.type === "Literal" && typeof message.value === "string") return message.value;

  const text = message.type === "Identifier" ? constants.get(message.name) : undefined;
  if (text === undefined)
    throw new InvalidOperationError(
      Operation.Read,
      path,
      "a selector ban's message is neither a string literal nor a string constant this file binds",
    );
  return text;
};
