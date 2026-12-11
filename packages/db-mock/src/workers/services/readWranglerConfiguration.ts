import type { ParseError } from "jsonc-parser";

import { parse, printParseErrorCode } from "jsonc-parser";
import { readFileSync } from "node:fs";

// A wrangler.jsonc read as its parsed object, the way wrangler reads its own: its comments are dropped and its
// Trailing commas allowed. The parser reports a fault and goes on, so a file with one throws here rather than being
// Used in part. Unlike jsonDateParse, no ISO string is revived as a Date, which is what wrangler does too.
/* oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- limit: the caller names the type the file is
   read as */
export const readWranglerConfiguration = <Configuration>(path: string): Configuration => {
  const errors: ParseError[] = [];
  const configuration: Configuration = parse(readFileSync(path, "utf8"), errors, { allowTrailingComma: true });
  if (errors.length > 0)
    throw new SyntaxError(
      `${path} is not valid JSONC: ${errors.map(({ error }) => printParseErrorCode(error)).join(", ")}`,
    );
  return configuration;
};
