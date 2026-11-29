import type { MjmlRootProps } from "mjml-blocks";

import { ALL_ATTRIBUTES_KEY } from "mjml-blocks";

// The value a root's mj-attributes set for one attribute of a tag, else the value its mj-all sets for every tag
export const getRootAttributeValue = (
  rootAttributes: MjmlRootProps["attributes"],
  tag: string,
  attribute: string,
): string | undefined => rootAttributes?.[tag]?.[attribute] ?? rootAttributes?.[ALL_ATTRIBUTES_KEY]?.[attribute];
