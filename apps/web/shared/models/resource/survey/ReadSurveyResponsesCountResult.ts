// The count is capped at DATASET_MAX_COUNTED_ROWS. isCapped says the true total is higher, and only it renders
// The capped form
export interface ReadSurveyResponsesCountResult {
  count: number;
  isCapped: boolean;
}
