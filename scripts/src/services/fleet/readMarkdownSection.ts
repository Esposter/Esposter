import { SECTION_SPLIT_REGEX } from "#src/services/shared/constants";

// The text under a level-two heading, or nothing when the text has no such heading. A page may hold only some of its
// Sections
export const readMarkdownSection = (text: string, heading: string): string =>
  (text.split(heading)[1] ?? "").split(SECTION_SPLIT_REGEX)[0] ?? "";
