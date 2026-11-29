import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { Entry } from "#src/models/shared/overlay/Entry";

// A write the screen shows when it is sent. It names its entry and nothing else that orders it: the queue key comes
// From the entry, and a rollback is not a member, since a dropped entry restores nothing. `predictions` are the derived
// Values the write states ahead of its answer, such as a reply's inherited values, and they settle with the entry
export interface OptimisticWriteOptions {
  entry: Entry;
  onError: (error: Error) => void;
  predictions?: DerivedFieldPrediction[];
}
