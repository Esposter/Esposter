import type { WikiParseResponse } from "#src/models/WikiParseResponse";

import { checkIsObject } from "#src/services/wiki/checkIsObject";
import { checkIsOptional } from "#src/services/wiki/checkIsOptional";
import { checkIsString } from "#src/services/wiki/checkIsString";

// The wikitext a page's text is read from, each level present or absent and the text a string
export const checkIsWikiParseResponse = (value: unknown): value is WikiParseResponse =>
  checkIsObject(value) &&
  checkIsOptional(
    value.parse,
    (parse) =>
      checkIsObject(parse) &&
      checkIsOptional(
        parse.wikitext,
        (wikitext) => checkIsObject(wikitext) && checkIsOptional(wikitext["*"], checkIsString),
      ),
  );
