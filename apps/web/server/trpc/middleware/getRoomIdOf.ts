// The room id is the bare input or its `roomId`, and an input carrying neither is rejected rather than let
// Through: a procedure whose room key is spelled any other way would otherwise pass unchecked on every call
export const getRoomIdOf = (input: unknown): unknown => {
  if (typeof input === "string") return input;
  if (typeof input === "object" && input !== null && "roomId" in input) return input.roomId;
  return undefined;
};
