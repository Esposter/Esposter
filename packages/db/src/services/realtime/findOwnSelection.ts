import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

import { SELECT_LEVEL } from "#src/services/realtime/constants";

// The selection of a join side's own column of its own occurrence, at the statement's top level, under the name it
// Returns it by
export const findOwnSelection = (key: ReadSetKey, selections: ReadSelection[]) =>
  key.level === SELECT_LEVEL
    ? selections.find(
        (candidate) =>
          candidate.table === key.table && candidate.column === key.column && candidate.occurrence === key.occurrence,
      )
    : undefined;
