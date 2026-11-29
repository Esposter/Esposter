import type { MjmlNode, MjmlRootProps } from "mjml-blocks";

import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { getRootAttributeValue } from "#shared/services/pageBuilder/email/getRootAttributeValue";
import { getBlockPropValue, getBlockTypeDefinition } from "vue-block-editor-headless";

// The value an email node's attribute resolves to, in MJML's order: the node's own prop, then the root's mj-attributes
// For its tag, then the root's mj-all, then the default its component carries
export const getEmailAttributeValue = (
  node: MjmlNode,
  attribute: string,
  rootAttributes: MjmlRootProps["attributes"],
): string | undefined => {
  const own = getBlockPropValue(node.props, attribute);
  if (typeof own === "string") return own;

  return (
    getRootAttributeValue(rootAttributes, node.type, attribute) ??
    getBlockTypeDefinition(emailRegistry, node.type)?.defaultAttributes[attribute]
  );
};
