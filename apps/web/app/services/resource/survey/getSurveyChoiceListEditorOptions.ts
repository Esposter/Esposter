import type { SurveyListEditorOptions } from "#src/models/resource/survey/SurveyListEditorOptions";
import type { z } from "zod";

import { getSurveyListEditorOptions } from "#src/services/resource/survey/getSurveyListEditorOptions";
import { checkIsBlankText } from "@esposter/shared";

// What a choice list's editor checks each row by: a choice needs a value, a value is unique within its list, and the
// Schema the choices are parsed by refuses everything else that makes one invalid
export const getSurveyChoiceListEditorOptions = <T extends { value: number | string }>(
  schema: z.ZodType<T>,
): SurveyListEditorOptions<T> => {
  const options = getSurveyListEditorOptions(schema, "Choice values must be unique", (choice) => String(choice.value));

  return {
    ...options,
    getItemError: (choice) =>
      checkIsBlankText(String(choice.value)) ? "A choice needs a value" : options.getItemError(choice),
  };
};
