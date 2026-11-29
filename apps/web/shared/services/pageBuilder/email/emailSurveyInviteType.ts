import type { EmailSurveyInviteNode } from "#shared/models/pageBuilder/EmailSurveyInviteNode";
import type { RenderContext } from "#shared/models/pageBuilder/RenderContext";
import type { MjmlBlockTypeDefinition } from "mjml-blocks";

import { EmailNodeType } from "#shared/models/pageBuilder/EmailNodeType";
import { SURVEY_INVITE_BUTTON_COLOR } from "#shared/services/pageBuilder/constants";
import { emailSurveyInviteFormSchema } from "#shared/services/pageBuilder/email/emailSurveyInviteFormSchema";
import { emailSurveyInvitePropsSchema } from "#shared/services/pageBuilder/email/emailSurveyInvitePropsSchema";
import { getSurveyInviteUrl } from "#shared/services/pageBuilder/getSurveyInviteUrl";
import { escapeAttribute, escapeText } from "@esposter/shared";

// A survey invite in an email, drawn as an MJML button linking to the published survey at the origin the email is
// Compiled for
export const emailSurveyInviteType = {
  allowedAttributes: {},
  defaultAttributes: {},
  // The survey is chosen through the same resource-link field the webpage's invite uses
  formSchema: emailSurveyInviteFormSchema,
  hasAlternativeText: false,
  propsSchema: emailSurveyInvitePropsSchema,
  render: (node, _slots, context) => {
    const { label, surveyId } = emailSurveyInvitePropsSchema.parse(node.props);
    return {
      attributes: {
        "background-color": SURVEY_INVITE_BUTTON_COLOR,
        href: escapeAttribute(getSurveyInviteUrl(context.origin, surveyId)),
      },
      content: escapeText(label),
      tagName: "mj-button",
    };
  },
  slots: {},
  type: EmailNodeType.SurveyInvite,
} satisfies MjmlBlockTypeDefinition<EmailSurveyInviteNode, RenderContext>;
