import type { SanitizePolicy } from "#src/internal/models/sanitizeHtml/SanitizePolicy";
import type { DefaultTreeAdapterTypes } from "parse5";

import { checkIsSourceAllowed } from "#src/internal/services/sanitizeHtml/checkIsSourceAllowed";
import { filterAttributes } from "#src/internal/services/sanitizeHtml/filterAttributes";
import { HTML_NAMESPACE, MAX_NESTING_DEPTH, NON_TEXT_TAGS, VOID_TAGS } from "#src/services/sanitizeHtml/constants";
import { escapeAttribute } from "#src/services/sanitizeHtml/escapeAttribute";
import { escapeText } from "#src/services/sanitizeHtml/escapeText";
import { getChildNodes } from "#src/services/sanitizeHtml/getChildNodes";
import { defaultTreeAdapter } from "parse5";

// Renders a parsed node as the markup it is allowed to be. Anything the policy does not name is unwrapped to its text,
// Or dropped with its content when it is a non-text element, so the output is built from allowed parts only
export const renderNode = (node: DefaultTreeAdapterTypes.ChildNode, policy: SanitizePolicy, depth: number): string => {
  if (defaultTreeAdapter.isTextNode(node)) return escapeText(node.value);
  if (!("tagName" in node) || depth > MAX_NESTING_DEPTH) return "";

  const children = getChildNodes(node)
    .map((child) => renderNode(child, policy, depth + 1))
    .join("");
  const isAllowed =
    node.namespaceURI === HTML_NAMESPACE &&
    !NON_TEXT_TAGS.includes(node.tagName) &&
    policy.allowedTags.includes(node.tagName) &&
    checkIsSourceAllowed(node, policy.allowedSources);
  if (!isAllowed) return NON_TEXT_TAGS.includes(node.tagName) ? "" : children;

  const attributes = Object.entries(filterAttributes(node, policy))
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join("");
  const opening = `<${node.tagName}${attributes}>`;
  return VOID_TAGS.includes(node.tagName) ? opening : `${opening}${children}</${node.tagName}>`;
};
