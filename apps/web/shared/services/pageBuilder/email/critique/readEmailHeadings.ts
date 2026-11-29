import type { EmailHeading } from "#shared/models/pageBuilder/EmailHeading";
import type { MjmlNode } from "mjml-blocks";

import { readRichTextHeadings } from "#shared/services/pageBuilder/email/critique/readRichTextHeadings";
import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { MjmlNodeType } from "mjml-blocks";
import { getBlockSlots } from "vue-block-editor-headless";

// The headings of an email's nodes in document order: each text block's, then the blocks nested under it
export const readEmailHeadings = (nodes: readonly MjmlNode[]): EmailHeading[] =>
  nodes.flatMap((node) => [
    ...(node.type === MjmlNodeType.Text ? readRichTextHeadings(node.props.id, node.props.content) : []),
    ...Object.values(getBlockSlots(emailRegistry.children, node)).flatMap((slotNodes) => readEmailHeadings(slotNodes)),
  ]);
