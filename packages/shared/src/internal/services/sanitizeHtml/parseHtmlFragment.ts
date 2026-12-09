import type { DefaultTreeAdapterTypes } from "parse5";

import { HTML_NAMESPACE } from "#src/services/sanitizeHtml/constants";
import { defaultTreeAdapter, parseFragment } from "parse5";

// The fragment is parsed as a body's would be, the context a rich-text container renders into, so the tree a browser
// Builds from the output is the tree this parse read
export const parseHtmlFragment = (html: string): DefaultTreeAdapterTypes.DocumentFragment =>
  parseFragment(defaultTreeAdapter.createElement("body", HTML_NAMESPACE, []), html, {});
