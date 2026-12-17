import { formatText } from "#src/services/shared/formatText";
import { toJson } from "#src/services/shared/toJson";

/**
 * The text the repository's formatter commits for a value at a path: indented as `JSON.stringify` indents, then
 * formatted by the formatter's own binary under its own configuration, for this path, so a value the formatter leaves
 * as it is comes back unchanged.
 */
export const formatJsonFile = (path: string, value: unknown): string => formatText(path, toJson(value));
