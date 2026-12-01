import { checkHasEmptyStateWithoutError } from "#src/services/sweeps/emptyStateWithoutError/checkHasEmptyStateWithoutError";
import { describe, expect, test } from "vitest";

describe(checkHasEmptyStateWithoutError, () => {
  // A scan that reports nothing reads exactly like a tree with every error branch drawn, so the planted violation
  // Comes first
  test.each([
    ["reports an empty state with no error branch", "<UiEmptyState />", true],
    ["reports nothing once an error state is drawn beside it", "<UiEmptyState />\n<UiErrorState />", false],
    ["reports nothing once an async body wraps the read", "<UiAsyncBody><UiEmptyState /></UiAsyncBody>", false],
    ["reports nothing with no empty state at all", "<UiErrorState />", false],
  ])("%s", (_title, text, expected) => {
    expect.hasAssertions();

    expect(checkHasEmptyStateWithoutError(text)).toBe(expected);
  });
});
