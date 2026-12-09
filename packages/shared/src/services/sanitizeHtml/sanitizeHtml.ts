import type { SanitizeHtmlOptions } from "#src/internal/models/sanitizeHtml/SanitizeHtmlOptions";

import { filterHtml } from "#src/internal/services/sanitizeHtml/filterHtml";
import { transformCellAlign } from "#src/internal/services/sanitizeHtml/transformCellAlign";
import { transformLink } from "#src/internal/services/sanitizeHtml/transformLink";
import { transformTable } from "#src/internal/services/sanitizeHtml/transformTable";
import {
  DEFAULT_ALLOWED_ATTRIBUTES,
  DEFAULT_ALLOWED_SCHEMES,
  DEFAULT_ALLOWED_TAGS,
  DEFAULT_LINK_ATTRIBUTES,
} from "#src/services/sanitizeHtml/constants";

const TEXT_ALIGN_REGEXES = [/^(?:left|right|center|justify)$/u];
// A table keeps only the layout this sanitiser writes onto it. Its style attribute is allowed so that layout survives,
// And a style attribute no rule names is dropped, so an author's table cannot pin itself over the page
const TABLE_ALLOWED_STYLES: NonNullable<SanitizeHtmlOptions["allowedStyles"]> = {
  table: { "border-collapse": [/^collapse$/u], width: [/^100%$/u] },
  td: { "text-align": TEXT_ALIGN_REGEXES },
  th: { "text-align": TEXT_ALIGN_REGEXES },
};

export const sanitizeHtml = (html: string, options?: SanitizeHtmlOptions): string =>
  filterHtml(html, {
    // A caller naming no attributes keeps the defaults, a link's address among them
    allowedAttributes: {
      ...(options?.allowedAttributes ?? DEFAULT_ALLOWED_ATTRIBUTES),
      a: [...new Set([...(options?.allowedAttributes?.a ?? DEFAULT_LINK_ATTRIBUTES), "href", "rel", "target"])],
      table: ["style"],
      td: ["style"],
      th: ["style"],
    },
    allowedClasses: options?.allowedClasses ?? {},
    allowedSchemes: DEFAULT_ALLOWED_SCHEMES,
    allowedSources: options?.allowedSources ?? {},
    allowedStyles: { ...options?.allowedStyles, ...TABLE_ALLOWED_STYLES },
    allowedTags: options?.allowedTags ?? DEFAULT_ALLOWED_TAGS,
    transformAttributes: {
      ...options?.transformAttributes,
      a: transformLink,
      table: transformTable,
      td: transformCellAlign,
      th: transformCellAlign,
    },
  });
