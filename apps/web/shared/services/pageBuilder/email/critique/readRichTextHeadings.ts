import type { EmailHeading } from "#shared/models/pageBuilder/EmailHeading";
import type { MjmlRichText } from "mjml-blocks";

import { checkHasRichTextContent } from "#shared/services/pageBuilder/email/critique/checkHasRichTextContent";
import { EMAIL_HEADING_NODE_TYPE } from "#shared/services/pageBuilder/email/critique/constants";

// The headings a text's rich text holds, in document order, each named by the text block that holds it
export const readRichTextHeadings = (nodeId: string, richText: MjmlRichText): EmailHeading[] => {
  const level = richText.attrs?.level;
  const heading =
    richText.type === EMAIL_HEADING_NODE_TYPE
      ? [{ isEmpty: !checkHasRichTextContent(richText), level: typeof level === "number" ? level : 1, nodeId }]
      : [];
  return [...heading, ...(richText.content ?? []).flatMap((child) => readRichTextHeadings(nodeId, child))];
};
