import { MAX_SURVEY_QUESTION_NAME_LENGTH, RESERVED_SURVEY_NAME } from "#src/services/constants";
import { z } from "zod";

// A name a question, column or calculated value is referred to by in an expression, which reads a brace as the edge of
// A reference
export const surveyNameSchema: z.ZodString = z
  .string()
  .max(MAX_SURVEY_QUESTION_NAME_LENGTH)
  .regex(/^[^{}]+$/u)
  .refine((name) => name !== RESERVED_SURVEY_NAME, { error: `A name cannot be ${RESERVED_SURVEY_NAME}` });
