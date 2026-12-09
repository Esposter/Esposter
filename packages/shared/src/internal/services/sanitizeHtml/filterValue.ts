import type { SanitizePolicy } from "#src/internal/models/sanitizeHtml/SanitizePolicy";

import { filterClasses } from "#src/internal/services/sanitizeHtml/filterClasses";
import { filterSrcset } from "#src/internal/services/sanitizeHtml/filterSrcset";
import { filterStyle } from "#src/internal/services/sanitizeHtml/filterStyle";
import { checkIsAllowedUrl } from "#src/services/sanitizeHtml/checkIsAllowedUrl";
import { SRCSET_ATTRIBUTE, URL_ATTRIBUTES } from "#src/services/sanitizeHtml/constants";
import { getOwnValue } from "#src/util/object/getOwnValue";

export const filterValue = (
  tagName: string,
  name: string,
  value: string,
  policy: SanitizePolicy,
): string | undefined => {
  if (name === "style") return filterStyle(value, getOwnValue(policy.allowedStyles, tagName));
  if (name === "class") return filterClasses(value, getOwnValue(policy.allowedClasses, tagName));
  if (name === SRCSET_ATTRIBUTE) return filterSrcset(value, policy.allowedSchemes);
  if (URL_ATTRIBUTES.includes(name)) return checkIsAllowedUrl(value, policy.allowedSchemes) ? value : undefined;
  return value;
};
