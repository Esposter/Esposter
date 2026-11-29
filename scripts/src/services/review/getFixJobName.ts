// The name `Review.yaml` gives the fix job of one review issue, `Fix issue #${{ matrix.issue }}`
export const getFixJobName = (issueNumber: number): string => `Fix issue #${issueNumber}`;
