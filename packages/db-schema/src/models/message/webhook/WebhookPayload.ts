import { selectUserInAuthSchema } from "#src/schema/auth/usersInAuth";
import { WEBHOOK_CONTENT_MAX_LENGTH } from "#src/services/message/webhook/constants";
import { URL_MAX_LENGTH } from "#src/services/shared/constants";
import { sanitizeTextHtml } from "@esposter/shared";
import { z } from "zod";

export interface WebhookPayload {
  avatar_url?: string | undefined;
  content: string;
  username?: string | undefined;
}
// Discord's payload also takes "embeds", but a message has nowhere to store one, so the schema refuses every key it
// Does not declare rather than accepting a payload and silently dropping part of it
export const webhookPayloadSchema = z.strictObject({
  // Drawn by every reader's browser as the message's picture, so only an https image is taken: a plain http one would
  // Be mixed content on the app's own pages
  avatar_url: z
    .url({ protocol: /^https$/u })
    .max(URL_MAX_LENGTH)
    .optional(),
  // Rendered as message markup like every other message body, so it is sanitized the same way before it is
  // Stored — the one message a caller outside the app writes cannot be the one that skips it
  content: z
    .string()
    .transform((html) => sanitizeTextHtml(html))
    .pipe(z.string().min(1).max(WEBHOOK_CONTENT_MAX_LENGTH)),
  // The name a user gets, so a padded or blank username is normalized or refused the way a user's own name is
  username: selectUserInAuthSchema.shape.name.optional(),
}) satisfies z.ZodType<WebhookPayload>;
