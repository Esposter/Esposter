import type { DeepOmit } from "#src/util/types/DeepOmit";

import { omitValue } from "#src/internal/util/object/omitValue";

// The walk copies every walked object, so the input is never mutated.
// A repeated call over an unchanged state returns values that compare equal.
// `DeepOmit` is the declared shape of the walk, whose keys are chosen at run time.
export const omitDeep = <T, TKey extends string>(value: T, ...keys: TKey[]) =>
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: at run time, which the compiler cannot
     follow */
  omitValue(value, new Set<string>(keys)) as DeepOmit<T, TKey>;
