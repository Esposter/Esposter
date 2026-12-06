import type { HtmlNode } from "#shared/models/pageBuilder/HtmlNode";
import type { HtmlRawNode } from "#shared/models/pageBuilder/HtmlRawNode";

import { checkIsHtmlElement } from "#shared/services/pageBuilder/checkIsHtmlElement";

export const checkIsRawNode = (node: HtmlNode): node is HtmlRawNode =>
  typeof node !== "string" && !checkIsHtmlElement(node);
