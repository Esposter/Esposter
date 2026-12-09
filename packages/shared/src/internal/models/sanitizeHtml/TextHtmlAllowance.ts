import type { SanitizeHtmlOptions } from "#src/internal/models/sanitizeHtml/SanitizeHtmlOptions";

// What one caller adds to the text policy: the tags and attributes beyond the shared writing kit, and the sources
// They must come from. A caller adds attributes to a kit tag's list, and never a URL scheme
export type TextHtmlAllowance = Pick<SanitizeHtmlOptions, "allowedAttributes" | "allowedSources" | "allowedTags">;
