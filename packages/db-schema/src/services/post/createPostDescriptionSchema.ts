import { POST_DESCRIPTION_MAX_LENGTH } from "#src/services/post/constants";
import { checkIsBlankText, readHtmlText, sanitizeTextHtml } from "@esposter/shared";
import { z } from "zod";

// A comment's description is the whole comment, so it is the one that may not be blank. Blank is judged on the text
// The markup shows, since markup such as an empty paragraph shows nothing. The description allows no image or embed,
// So a description holding only one is blank too. A comment and a post are sanitized the same way against the same cap
export const createPostDescriptionSchema = (schema: z.ZodString, minLength: number) =>
  schema
    .transform((html) => sanitizeTextHtml(html))
    .pipe(z.string().min(minLength).max(POST_DESCRIPTION_MAX_LENGTH))
    .refine((html) => minLength === 0 || !checkIsBlankText(readHtmlText(html)), {
      error: "A comment may not be blank",
    });
