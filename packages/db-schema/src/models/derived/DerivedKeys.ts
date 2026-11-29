import type { DERIVED_VALUE_KEY } from "#src/services/derived/constants";
import type { IsAny } from "type-fest";

// The keys of a row whose value is a derived column's, found by the brand each derived column's value carries
// An `any` value carries every brand, so it is no derived column's and is left out
export type DerivedKeys<TRow> = Extract<
  {
    [TKey in keyof TRow]-?: IsAny<TRow[TKey]> extends true
      ? never
      : typeof DERIVED_VALUE_KEY extends keyof NonNullable<TRow[TKey]>
        ? TKey
        : never;
  }[keyof TRow],
  keyof TRow
>;
