import type { DefaultTreeAdapterTypes } from "parse5";

import { checkIsTemplate } from "#src/services/sanitizeHtml/checkIsTemplate";

export const getChildNodes = (element: DefaultTreeAdapterTypes.Element): DefaultTreeAdapterTypes.ChildNode[] =>
  checkIsTemplate(element) ? element.content.childNodes : element.childNodes;
