import { DIRECTIVE_KEYWORD_REGEX } from "#src/services/sweeps/directives/constants";

// Each directive keyword with its action spelled in capitals, so the text no longer opens a directive. Only ASCII is
// Replaced, so a text read as latin1 comes back byte for byte the same apart from the keywords
export const neutraliseText = (text: string): string =>
  text.replaceAll(DIRECTIVE_KEYWORD_REGEX, (keyword) =>
    keyword.replace(/disable$/u, "DISABLED").replace(/enable$/u, "ENABLED"),
  );
