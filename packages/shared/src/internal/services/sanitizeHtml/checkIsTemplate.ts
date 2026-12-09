import type { DefaultTreeAdapterTypes } from "parse5";

// A template is the one element that carries a content fragment, which parse5 gives it in place of child nodes of its
// Own
export const checkIsTemplate = (
  element: DefaultTreeAdapterTypes.Element,
): element is DefaultTreeAdapterTypes.Template => "content" in element;
