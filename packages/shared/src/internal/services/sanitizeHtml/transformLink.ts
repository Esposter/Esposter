import type { AttributesTransformer } from "#src/internal/models/sanitizeHtml/AttributesTransformer";

// Every link rendered from HTML opens in a tab of its own, never the page it was read on, and whatever the markup asked
// For, the page it opens gets no handle back to ours: an author's rel="opener" would hand it one to navigate this tab
export const transformLink: AttributesTransformer = (attributes) => ({
  ...attributes,
  rel: "noopener noreferrer nofollow",
  target: "_blank",
});
