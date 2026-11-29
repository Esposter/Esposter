import type { DerivedKeys } from "#src/models/derived/DerivedKeys";
import type { Except } from "type-fest";

// A draft, and a patch of one, names no derived key, since the server alone derives its value
export type DerivedDraft<TRow> = Except<TRow, DerivedKeys<TRow>>;
