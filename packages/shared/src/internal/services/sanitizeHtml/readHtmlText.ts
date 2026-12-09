import { collectText } from "#src/internal/services/sanitizeHtml/collectText";
import { parseHtmlFragment } from "#src/internal/services/sanitizeHtml/parseHtmlFragment";

// The text the markup shows to a reader. An element that shows no text, such as a rule or a checkbox, contributes
// Nothing to it
export const readHtmlText = (html: string): string => collectText(parseHtmlFragment(html).childNodes, 0);
