import { participantTokenInputSchema } from "#shared/models/db/survey/ParticipantTokenInput";
import { surveyResponseModelSchema } from "#shared/models/db/survey/SurveyResponseModel";
import { z } from "zod";

// The fields every save of a response carries, which the create and the update each spread beside their own
export const surveyResponseSaveInputSchema = z.object({
  // Whether this save leaves the response in progress, false for the one that submits it
  isDraft: z.boolean(),
  model: surveyResponseModelSchema,
  participantToken: participantTokenInputSchema,
});
