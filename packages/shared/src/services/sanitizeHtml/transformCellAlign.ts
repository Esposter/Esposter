import type { AttributesTransformer } from "#src/models/sanitizeHtml/AttributesTransformer";

import { appendStyle } from "#src/services/sanitizeHtml/appendStyle";

// A cell's `align` attribute is dropped in favour of the equivalent style, so the one allowed attribute carries it
export const transformCellAlign: AttributesTransformer = ({ align, ...attributes }) =>
  align ? { ...attributes, style: appendStyle(attributes.style, `text-align:${align}`) } : attributes;
