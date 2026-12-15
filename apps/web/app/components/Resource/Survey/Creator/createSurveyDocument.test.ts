import { describe } from "vitest";
import { surveyDocumentSchema } from "vue-survey-engine-headless";

// A survey with no content and the given root props, the document a creator test loads into its store
export const createSurveyDocument = (rootProps: Record<string, unknown>) =>
  surveyDocumentSchema.parse({ content: [], root: { props: rootProps } });

describe.todo("createSurveyDocument");
