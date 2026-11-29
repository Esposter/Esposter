import { surveyInviteNodeType } from "#shared/services/pageBuilder/surveyInviteNodeType";

// The survey invite's props in an email: the webpage invite's, with no element id, since an email's elements are not
// Linked to
export const emailSurveyInvitePropsSchema = surveyInviteNodeType.propsSchema.omit({ elementId: true });
