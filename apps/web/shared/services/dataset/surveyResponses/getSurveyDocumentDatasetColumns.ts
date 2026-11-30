import type { DatasetColumn } from "#shared/models/dataset/DatasetColumn";
import type { SurveyDocument } from "vue-survey-engine-headless";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { getColumnType } from "#shared/services/dataset/surveyResponses/getColumnType";
import { normalizeString } from "@esposter/shared";
import { checkIsSurveyAnsweringNode, flattenSurveyQuestions } from "vue-survey-engine-headless";

// A dynamic panel is one question, so its one column is the answer of the whole panel rather than one per
// Template question. A calculated value flagged for the result is written into each completed response, so it has a
// Column beside the questions
export const getSurveyDocumentDatasetColumns = (document: SurveyDocument): DatasetColumn[] => [
  ...flattenSurveyQuestions(document.content)
    .filter((question) => checkIsSurveyAnsweringNode(question))
    .map((question) => {
      const { name, title } = question.props;
      const normalizedTitle = normalizeString(title);
      return { name, type: getColumnType(question), ...(normalizedTitle && { title: normalizedTitle }) };
    }),
  ...document.root.props.calculatedValues
    .filter(({ includeIntoResult }) => includeIntoResult)
    .map(({ name }) => ({ name, type: ColumnType.String })),
];
