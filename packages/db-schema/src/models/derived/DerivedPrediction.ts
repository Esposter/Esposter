// Whether a client may move a derived value at once, or only the server's answer sets it
export const DerivedPrediction = { AnswerOnly: "AnswerOnly", Predicted: "Predicted" } as const;
export type DerivedPrediction = (typeof DerivedPrediction)[keyof typeof DerivedPrediction];
