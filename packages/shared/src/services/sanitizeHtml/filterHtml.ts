import type { SanitizePolicy } from "#src/models/sanitizeHtml/SanitizePolicy";
import type { DefaultTreeAdapterTypes } from "parse5";

import { collectText } from "#src/services/sanitizeHtml/collectText";
import { escapeText } from "#src/services/sanitizeHtml/escapeText";
import { parseHtmlFragment } from "#src/services/sanitizeHtml/parseHtmlFragment";
import { renderNode } from "#src/services/sanitizeHtml/renderNode";

// The output is then parsed and filtered again: markup that does not come back unchanged is one a second parse could
// Read as a different tree, so it is replaced by its text
export const filterHtml = (html: string, policy: SanitizePolicy): string => {
  const renderNodes = (nodes: DefaultTreeAdapterTypes.ChildNode[]): string =>
    nodes.map((node) => renderNode(node, policy, 0)).join("");

  const childNodes = parseHtmlFragment(html).childNodes;
  const output = renderNodes(childNodes);

  const reparsedOutput = renderNodes(parseHtmlFragment(output).childNodes);
  return reparsedOutput === output ? output : escapeText(collectText(childNodes, 0));
};
