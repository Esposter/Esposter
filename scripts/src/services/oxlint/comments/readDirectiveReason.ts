import { DIRECTIVE_REASON_TEXT_REGEX } from "#src/services/oxlint/comments/constants";

// The reason a directive states, read as one line of prose so a reason wrapped across a block comment's lines reads the
// Same as one on a single line; `""` when it states none
export const readDirectiveReason = (value: string): string =>
  (DIRECTIVE_REASON_TEXT_REGEX.exec(value)?.groups?.reason ?? "").replaceAll(/\s+/gu, " ").trim();
