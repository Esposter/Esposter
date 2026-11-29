import type { DatasetColumnType } from "#shared/models/dataset/DatasetColumnType";
import type { SurveyQuestionNode } from "vue-survey-engine-headless";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { DATE_INPUT_TYPES } from "#shared/services/dataset/surveyResponses/constants";
import { SurveyExpressionDisplayFormat, SurveyNodeType, SurveyTextInputType } from "vue-survey-engine-headless";

export const getColumnType = (question: SurveyQuestionNode): DatasetColumnType => {
  switch (question.type) {
    case SurveyNodeType.Boolean:
      return ColumnType.Boolean;
    case SurveyNodeType.Expression:
      return question.props.displayFormat === SurveyExpressionDisplayFormat.None
        ? ColumnType.String
        : ColumnType.Number;
    case SurveyNodeType.Rating:
    case SurveyNodeType.Slider:
      return ColumnType.Number;
    case SurveyNodeType.Text:
      if (question.props.inputType === SurveyTextInputType.Number) return ColumnType.Number;
      else if (DATE_INPUT_TYPES.has(question.props.inputType)) return ColumnType.Date;
      else return ColumnType.String;
    default:
      return ColumnType.String;
  }
};
