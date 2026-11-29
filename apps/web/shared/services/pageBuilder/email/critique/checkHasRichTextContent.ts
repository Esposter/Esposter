import type { MjmlRichText } from "mjml-blocks";

import { checkIsBlankText } from "@esposter/shared";

// Whether a rich text node or any node under it holds some text: a text of spaces holds none
export const checkHasRichTextContent = (richText: MjmlRichText): boolean =>
  !checkIsBlankText(richText.text) || (richText.content ?? []).some((child) => checkHasRichTextContent(child));
