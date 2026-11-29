import type { DerivedKeys } from "#src/models/derived/DerivedKeys";
import type { Except } from "type-fest";

// A row with each derived key readonly, since the server writes a derived value and a client only reads it
export type DerivedRow<TRow> = { readonly [TKey in DerivedKeys<TRow>]: TRow[TKey] } & Except<TRow, DerivedKeys<TRow>>;
