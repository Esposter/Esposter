import type { z } from "zod";

import { surveyResponseSaveInputSchema } from "#shared/models/db/survey/SurveyResponseSaveInput";
import { selectSurveyResponseInResourceSchema } from "@esposter/db-schema";

export const updateSurveyResponseInputSchema = selectSurveyResponseInResourceSchema
  .pick({ id: true, modelVersion: true, pageNumber: true, resourceId: true })
  .extend(surveyResponseSaveInputSchema.shape);
export type UpdateSurveyResponseInput = z.infer<typeof updateSurveyResponseInputSchema>;
