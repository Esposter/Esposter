import type { AttributesTransformer } from "#src/internal/models/sanitizeHtml/AttributesTransformer";

import { appendStyle } from "#src/internal/services/sanitizeHtml/appendStyle";

export const transformTable: AttributesTransformer = (attributes) => ({
  ...attributes,
  style: appendStyle(attributes.style, "width:100%; border-collapse: collapse;"),
});
