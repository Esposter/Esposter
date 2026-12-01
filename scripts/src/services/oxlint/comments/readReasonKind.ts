import { DIRECTIVE_KIND_REGEX } from "#src/services/oxlint/comments/constants";

// The kind a reason opens with, or `""` when it opens with none of the four
export const readReasonKind = (reason: string): string => DIRECTIVE_KIND_REGEX.exec(reason)?.groups?.kind ?? "";
