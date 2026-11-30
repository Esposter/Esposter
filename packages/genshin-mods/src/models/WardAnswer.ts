export const WardAnswer = { Cancel: "Cancel", Proceed: "Proceed", Worktree: "Move to a worktree" } as const;
export type WardAnswer = (typeof WardAnswer)[keyof typeof WardAnswer];
// Each answer's place in the order the question offers them. Keyed by every answer, so an answer added to WardAnswer
// Fails the typecheck until it is placed
const WardAnswerOrder: Record<WardAnswer, number> = {
  [WardAnswer.Cancel]: 2,
  [WardAnswer.Proceed]: 0,
  [WardAnswer.Worktree]: 1,
};
// In the order the question offers them
export const WardAnswers: readonly WardAnswer[] = Object.values(WardAnswer).toSorted(
  (firstAnswer, secondAnswer) => WardAnswerOrder[firstAnswer] - WardAnswerOrder[secondAnswer],
);
