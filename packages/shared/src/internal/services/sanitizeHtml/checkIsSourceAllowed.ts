import type { SanitizePolicy } from "#src/internal/models/sanitizeHtml/SanitizePolicy";
import type { DefaultTreeAdapterTypes } from "parse5";

import { getOwnValue } from "#src/util/object/getOwnValue";

// An element whose tag a policy names a source for is kept only when every source attribute it names is present and
// Matches one of its patterns. A tag with no source rule is kept as its tag policy allows
export const checkIsSourceAllowed = (
  element: DefaultTreeAdapterTypes.Element,
  allowedSources: SanitizePolicy["allowedSources"],
): boolean => {
  const sourceRules = getOwnValue(allowedSources, element.tagName);
  if (!sourceRules) return true;

  return Object.entries(sourceRules).every(([name, patterns]) => {
    const attribute = element.attrs.find((elementAttribute) => elementAttribute.name === name);
    return attribute !== undefined && patterns.some((pattern) => pattern.test(attribute.value));
  });
};
