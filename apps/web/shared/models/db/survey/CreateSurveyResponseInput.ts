import type { z } from "zod";

import { surveyResponseSaveInputSchema } from "#shared/models/db/survey/SurveyResponseSaveInput";
import { selectSurveyResponseInResourceSchema } from "@esposter/db-schema";

export const createSurveyResponseInputSchema = selectSurveyResponseInResourceSchema
  .pick({ id: true, pageNumber: true, resourceId: true })
  .extend(surveyResponseSaveInputSchema.shape);
export type CreateSurveyResponseInput = z.infer<typeof createSurveyResponseInputSchema>;
