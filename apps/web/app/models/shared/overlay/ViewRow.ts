import type { Draft } from "#src/models/shared/overlay/Draft";
import type { Versioned } from "#src/models/shared/overlay/Versioned";
import type { DerivedKeys } from "@esposter/db-schema";

// A row as an entry reads it: a draft that also carries each derived key, readonly, since the server derives those
export type ViewRow<TRow extends Versioned> = Readonly<Draft<TRow> & Pick<TRow, DerivedKeys<TRow>>>;
