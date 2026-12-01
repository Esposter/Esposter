// Each node type a survey holds, named by the type tag its node carries in the document, which an exported document and
// The dataset's column rules read
export const SurveyNodeType = {
  Boolean: "boolean",
  ButtonGroup: "buttongroup",
  Checkbox: "checkbox",
  Comment: "comment",
  Dropdown: "dropdown",
  Expression: "expression",
  Html: "html",
  Image: "image",
  ImagePicker: "imagepicker",
  Matrix: "matrix",
  MatrixDynamic: "matrixdynamic",
  MultipleText: "multipletext",
  Page: "page",
  Panel: "panel",
  PanelDynamic: "paneldynamic",
  RadioGroup: "radiogroup",
  Ranking: "ranking",
  Rating: "rating",
  Slider: "slider",
  TagBox: "tagbox",
  Text: "text",
} as const;
export type SurveyNodeType = (typeof SurveyNodeType)[keyof typeof SurveyNodeType];
export const SurveyNodeTypes: readonly SurveyNodeType[] = Object.values(SurveyNodeType);
