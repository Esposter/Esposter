import type { SurveyLogicValue } from "#src/models/SurveyLogicValue";

// The items of an array value: a list's elements, or a matrix's values keyed by row. Anything else holds no items
export const getSurveyArrayItems = (data: SurveyLogicValue): SurveyLogicValue[] => {
  if (Array.isArray(data)) return data;
  else if (typeof data === "object") return Object.values(data);
  else return [];
};
