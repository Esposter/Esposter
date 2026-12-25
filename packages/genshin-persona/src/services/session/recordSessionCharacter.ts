import type { Nameplate } from "#src/models/Nameplate";

import { pruneStalePickRecords } from "#src/services/selection/pruneStalePickRecords";
import { readPickRecords } from "#src/services/selection/readPickRecords";
import { writePickRecords } from "#src/services/selection/writePickRecords";

// The session's record is what every later reader trusts — the start hook on a compact or resume, the hooks
// Module, the speech — so whoever changes a session's character writes it here, and so does whoever changes the
// Language that character's name is drawn in
export const recordSessionCharacter = (
  { displayName, element, name }: Nameplate,
  sessionId: string,
  todayIsoDate: string,
): void => {
  const pickRecords = pruneStalePickRecords(readPickRecords(), todayIsoDate);
  const otherRecords = pickRecords.filter((record) => record.sessionId !== sessionId);
  writePickRecords([...otherRecords, { displayName, element, isoDate: todayIsoDate, name, sessionId }]);
};
