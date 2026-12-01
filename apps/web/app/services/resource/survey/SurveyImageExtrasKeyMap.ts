import { SurveyNodeType } from "vue-survey-engine-headless";

// The props an image kind's editors draw, which its form leaves out so each prop is drawn once
export const SurveyImageExtrasKeyMap: Partial<Record<SurveyNodeType, string[]>> = {
  [SurveyNodeType.ImagePicker]: ["choices"],
};
