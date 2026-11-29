import type { SanitizePolicy } from "#src/models/sanitizeHtml/SanitizePolicy";
import type { DefaultTreeAdapterTypes } from "parse5";

import { collectText } from "#src/services/sanitizeHtml/collectText";
import { HTML_NAMESPACE } from "#src/services/sanitizeHtml/constants";
import { escapeText } from "#src/services/sanitizeHtml/escapeText";
import { renderNode } from "#src/services/sanitizeHtml/renderNode";
import { defaultTreeAdapter, parseFragment } from "parse5";

// The fragment is parsed as a body's would be, the context a rich-text container renders into, so the tree a browser
// Builds from the output is the tree this filter read. The output is then parsed and filtered again: markup that does
// Not come back unchanged is one a second parse could read as a different tree, so it is replaced by its text
export const filterHtml = (html: string, policy: SanitizePolicy): string => {
  const context = defaultTreeAdapter.createElement("body", HTML_NAMESPACE, []);
  const renderNodes = (nodes: DefaultTreeAdapterTypes.ChildNode[]): string =>
    nodes.map((node) => renderNode(node, policy, 0)).join("");

  const childNodes = parseFragment(context, html, {}).childNodes;
  const output = renderNodes(childNodes);

  const reparsedOutput = renderNodes(parseFragment(context, output, {}).childNodes);
  return reparsedOutput === output ? output : escapeText(collectText(childNodes, 0));
};
