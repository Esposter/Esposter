import type { EmailSurveyInviteNode } from "#shared/models/pageBuilder/EmailSurveyInviteNode";

import { emailSurveyInvitePropsSchema } from "#shared/models/pageBuilder/email/emailSurveyInvitePropsSchema";
import { EmailNodeType } from "#shared/models/pageBuilder/EmailNodeType";
import { createMjmlNodeBranch } from "mjml-blocks";
import { z } from "zod";

// The survey invite leaf's node schema: the webpage invite's props without an element id, strict over the id, under the
// Email's type tag
export const emailSurveyInviteNodeSchema = createMjmlNodeBranch(
  EmailNodeType.SurveyInvite,
  z.strictObject(emailSurveyInvitePropsSchema.shape),
  {},
) satisfies z.ZodType<EmailSurveyInviteNode>;
