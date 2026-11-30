import type { ColumnValue } from "#shared/models/resource/sheet/column/ColumnValue";

import { PROGRAM_PARTICIPANT_KEY_VALUE_MAX_LENGTH } from "@esposter/db-schema";
import { normalizeString } from "@esposter/shared";

// The key an audience cell names, trimmed the way a participant's key is stored, or "" when the cell names none. A cell
// Longer than any identifier is not a key either, since no later request could name the participant it would issue.
// Generation issues a participant under this key and the invite export matches a row by it, so both read a cell here
export const getAudienceKeyValue = (cell: ColumnValue | undefined): string => {
  if (typeof cell !== "string") return "";

  const keyValue = normalizeString(cell);
  return keyValue.length <= PROGRAM_PARTICIPANT_KEY_VALUE_MAX_LENGTH ? keyValue : "";
};
