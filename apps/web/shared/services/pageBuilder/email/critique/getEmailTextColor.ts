import type { CritiqueSources } from "#shared/models/pageBuilder/CritiqueSources";
import type { SrgbColor } from "#shared/models/shared/SrgbColor";
import type { MjmlRootProps, MjmlTextNode } from "mjml-blocks";

import { PAGE_TEXT_COLOR } from "#shared/services/pageBuilder/critique/constants";
import { getRootAttributeValue } from "#shared/services/pageBuilder/email/getRootAttributeValue";
import { checkIsBlankText } from "@esposter/shared";
import { MjmlNodeType } from "mjml-blocks";
import { getBlockPropValue } from "vue-block-editor-headless";

// The colour a text is drawn in: its own, read through the caller's reader, else black, the colour its component
// Defaults to. A colour a head default sets is unchecked, since the check cannot attribute that colour to this text
export const getEmailTextColor = (
  node: MjmlTextNode,
  attributes: MjmlRootProps["attributes"],
  readColor: CritiqueSources["readColor"],
): SrgbColor | undefined => {
  const value = getBlockPropValue(node.props, "color");
  if (typeof value === "string" && !checkIsBlankText(value)) return readColor(value);

  const headDefault = getRootAttributeValue(attributes, MjmlNodeType.Text, "color");
  return headDefault === undefined ? PAGE_TEXT_COLOR : undefined;
};
