import { MAX_EMAIL_NODES } from "#shared/services/pageBuilder/email/constants";
import { emailSurveyInviteNodeSchema } from "#shared/services/pageBuilder/email/emailSurveyInviteNodeSchema";
import { noteRichText } from "#shared/services/pageBuilder/email/noteRichText";
import { createMjmlNodeSchema } from "mjml-blocks";

// The email's schemas: MJML's built-in nodes with the survey invite beside them, and the Note's writing kit as rich
// Text
export const emailSchemas = createMjmlNodeSchema({
  leafNodeSchema: emailSurveyInviteNodeSchema,
  maxChildren: MAX_EMAIL_NODES,
  richText: noteRichText,
});
