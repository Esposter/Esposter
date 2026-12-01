const EMPTY_STATE_REGEX = /<UiEmptyState/u;
const ERROR_BRANCH_REGEX = /UiErrorState|UiAsyncBody/u;
// A file drawing the empty state with no error branch shows it where a failed read's error belongs
export const checkHasEmptyStateWithoutError = (text: string): boolean =>
  EMPTY_STATE_REGEX.test(text) && !ERROR_BRANCH_REGEX.test(text);
