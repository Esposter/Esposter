import type { RowKey } from "#src/models/shared/overlay/RowKey";

// A row an entry set, with the row the view held before the set. The predictor reads each write's difference from these
// Two rows, so a write that replaces no held row has no `before`
export interface RecordedWrite {
  after: object;
  before?: object | undefined;
  key: RowKey;
  table: string;
}
