import { SurveyTextInputType } from "vue-survey-engine-headless";

export const DATE_INPUT_TYPES: ReadonlySet<SurveyTextInputType> = new Set([
  SurveyTextInputType.Date,
  SurveyTextInputType.DatetimeLocal,
]);
