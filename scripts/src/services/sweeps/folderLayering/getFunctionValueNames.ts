import { FUNCTION_VALUE_REGEX } from "#src/services/sweeps/folderLayering/constants";

// The names a file exports with a function as their value, which read as functions whatever their name ends in
export const getFunctionValueNames = (text: string): string[] =>
  Array.from(text.matchAll(FUNCTION_VALUE_REGEX), ({ groups }) => groups?.name ?? "");
