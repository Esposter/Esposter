import { TRACKER_REFERENCE_REGEX } from "#src/services/oxlint/comments/constants";

// A reason naming the GitHub issue or pull request its upstream defect waits on, the one a release is checked against
export const checkNamesTrackerReference = (reason: string): boolean => TRACKER_REFERENCE_REGEX.test(reason);
