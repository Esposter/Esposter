// How a recorded write answers its caller for the projection the caller asked for, keyed by the recorded statement the
// Caller holds
export const statementAnswerMap = new WeakMap<object, (result: unknown) => unknown>();
// The result a recorded statement answers its caller with: the rows it resolved to, projected to the columns the caller
// Asked for
export const answerReturned = (statement: object, result: unknown): unknown => {
  const answer = statementAnswerMap.get(statement);
  return answer ? answer(result) : result;
};
