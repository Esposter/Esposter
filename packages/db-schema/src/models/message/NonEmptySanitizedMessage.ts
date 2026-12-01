import { sanitizedMessageSchema } from "#src/models/message/SanitizedMessage";
import { MESSAGE_MAX_LENGTH } from "#src/services/message/constants";
import { z } from "zod";

// Message markup that must say something once sanitized: markup that sanitizes away to nothing is refused, with the
// Length bound measured on what survives as `sanitizedMessageSchema` measures it. The bound is stated again on this
// Output, the side a request schema's constraints are read from
export const nonEmptySanitizedMessageSchema = sanitizedMessageSchema.pipe(z.string().min(1).max(MESSAGE_MAX_LENGTH));
