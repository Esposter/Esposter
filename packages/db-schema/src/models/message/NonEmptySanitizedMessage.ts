import { sanitizedMessageSchema } from "#src/models/message/SanitizedMessage";
import { z } from "zod";

// Message markup that must say something once sanitized: markup that sanitizes away to nothing is refused, with the
// Length bound measured on what survives as `sanitizedMessageSchema` measures it
export const nonEmptySanitizedMessageSchema = sanitizedMessageSchema.pipe(z.string().min(1));
