import type { SanitizePolicy } from "#src/internal/models/sanitizeHtml/SanitizePolicy";
import type { DefaultTreeAdapterTypes } from "parse5";

import { checkIsMetaRefresh } from "#src/internal/services/sanitizeHtml/checkIsMetaRefresh";
import { filterValue } from "#src/internal/services/sanitizeHtml/filterValue";
import { getOwnValue } from "#src/util/object/getOwnValue";

// Keeps the attributes a tag's policy names, each in the form the policy allows. A transform runs first, so what it
// Writes is filtered like the markup it replaced. Attribute names come from the parser already lower-cased
export const filterAttributes = (
  element: DefaultTreeAdapterTypes.Element,
  policy: SanitizePolicy,
): Record<string, string> => {
  const { tagName } = element;
  const allowedAttributes = getOwnValue(policy.allowedAttributes, tagName) ?? [];
  const isClassAllowed = Object.hasOwn(policy.allowedClasses, tagName);
  const parsedAttributes = Object.fromEntries(element.attrs.map(({ name, value }) => [name, value]));
  const transform = getOwnValue(policy.transformAttributes, tagName);
  const attributes = transform ? transform(parsedAttributes) : parsedAttributes;

  const kept: Record<string, string> = {};
  for (const [name, value] of Object.entries(attributes)) {
    if (name === "class" ? !isClassAllowed : !allowedAttributes.includes(name)) continue;
    if (name === "content" && checkIsMetaRefresh(tagName, attributes)) continue;

    const filteredValue = filterValue(tagName, name, value, policy);
    if (filteredValue !== undefined) kept[name] = filteredValue;
  }
  return kept;
};
