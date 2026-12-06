import type { SurveyListEditorOptions } from "#src/models/resource/survey/SurveyListEditorOptions";
import type { z } from "zod";

// A list editor's checks for a row: the row's schema refuses everything that makes it invalid, and a key is
// Unique within its list
export const getSurveyListEditorOptions = <T>(
  schema: z.ZodType<T>,
  duplicateMessage: string,
  getKey: (item: T) => string,
): SurveyListEditorOptions<T> => ({
  duplicateMessage,
  getItemError: (item) => schema.safeParse(item).error?.issues[0]?.message,
  getKey,
});
