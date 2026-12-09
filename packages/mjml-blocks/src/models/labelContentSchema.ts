import { MJML_CONTENT_MAX_LENGTH } from "#src/services/constants";
import { z } from "zod";

// The text a label-kind component holds, which the reader writes decoded. The schema bounds only its length.
// Markup is not refused here: the renderer escapes it, so it shows as literal text.
export const labelContentSchema: z.ZodString = z.string().max(MJML_CONTENT_MAX_LENGTH);
