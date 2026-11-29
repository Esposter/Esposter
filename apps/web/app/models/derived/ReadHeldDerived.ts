import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { HeldDerivedRow } from "#src/models/derived/HeldDerivedRow";

// Reads the values a row is held with, as the server last answered them, with no prediction applied
export type ReadHeldDerived = (table: DerivedFieldsTableName, id: string) => HeldDerivedRow | undefined;
