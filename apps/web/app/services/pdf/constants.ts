import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

// The renderer's own data, served from its install by Nitro's public assets under these base URLs
export const PDF_CMAP_BASE_URL = "/pdfjs/character-maps/";
export const PDF_STANDARD_FONT_DATA_BASE_URL = "/pdfjs/standard_fonts/";
export const PDF_WASM_BASE_URL = "/pdfjs/wasm/";
// The annotation icons the renderer asks for by name beside this path, served from the copies under public/pdfjs/images
export const PDF_IMAGE_RESOURCES_BASE_URL = "/pdfjs/images/";
export const PDF_COMMENTS_EMPTY_STATE = {
  description: "",
  meaning: UiIconMeaning.Comment,
  title: "This PDF has no comments",
};
export const PDF_OUTLINE_EMPTY_STATE = {
  description: "",
  meaning: UiIconMeaning.Bookmark,
  title: "This PDF has no outline",
};
