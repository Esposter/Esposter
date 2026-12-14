import type { ReviewRange } from "#src/models/review/ReviewRange";
import type { ReviewWindow } from "#src/models/review/ReviewWindow";

import { REVIEW_WINDOW_FILE_CAP } from "#src/services/review/constants";
import { readOwedCommits } from "#src/services/review/readOwedCommits";
import { splitReviewCommits } from "#src/services/review/splitReviewCommits";
import { toWindow } from "#src/services/review/toWindow";

// Every window the commits owed split into, oldest first, so the run plans all of them at once. Empty when nothing
// Is owed.
export const readReviewWindows = (range: ReviewRange): ReviewWindow[] =>
  splitReviewCommits(readOwedCommits(range), REVIEW_WINDOW_FILE_CAP).map((windowCommits) => toWindow(windowCommits));
