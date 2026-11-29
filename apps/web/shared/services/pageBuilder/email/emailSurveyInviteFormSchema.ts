import { surveyInviteNodeType } from "#shared/services/pageBuilder/surveyInviteNodeType";

// The survey invite's form in an email: the webpage invite's, with no element id, since an email's elements are not
// Linked to
export const emailSurveyInviteFormSchema = surveyInviteNodeType.formSchema.omit({ elementId: true });
