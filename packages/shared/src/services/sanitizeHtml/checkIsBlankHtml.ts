import { readHtmlText } from "#src/internal/services/sanitizeHtml/readHtmlText";
import { checkIsBlankText } from "#src/util/text/checkIsBlankText";

// A rich text value is blank when the text its markup shows is, so an empty paragraph is blank as the server judges it
export const checkIsBlankHtml = (html: string): boolean => checkIsBlankText(readHtmlText(html));
