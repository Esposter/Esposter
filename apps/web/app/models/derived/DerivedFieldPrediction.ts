import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";

// A change a pending write makes to one derived field of one row, held until the write settles. A difference moves the
// Value held for the field, and a value sets it, as a new row's inherited values are set
export interface DerivedFieldPrediction {
  change: { by: number } | { value: PostDerivedFields[keyof PostDerivedFields] };
  field: keyof PostDerivedFields;
  id: string;
  table: DerivedFieldsTableName;
}
