import type { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";
import type { ScreenRecords } from "#src/models/screen/ScreenRecords";

// Holds a read record under its key, its value typed by that key
export const holdRecord = <K extends ScreenRecordKey>(
  records: Partial<ScreenRecords>,
  key: K,
  record: ScreenRecords[K],
) => {
  records[key] = record;
};
