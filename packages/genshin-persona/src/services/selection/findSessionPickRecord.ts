import type { PickRecord } from "#src/models/PickRecord";

// The record a session is known by: matched on its session id alone, so every reader agrees which record is the
// Session's, and none can match on a field that happens to compile
export const findSessionPickRecord = (pickRecords: PickRecord[], sessionId: string): PickRecord | undefined =>
  pickRecords.find((record) => record.sessionId === sessionId);
