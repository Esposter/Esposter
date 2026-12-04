// A value set whose declaration order is its meaning, held `as const satisfies OrderedValueSet`, so the sorting rule
// Leaves its keys as written and its list is read off it. JavaScript enumerates an integer-like key first whatever
// Order it is written in, so such a key is refused rather than left to reorder the set
export type OrderedValueSet = Readonly<Partial<Record<`${number}`, never>>> & Readonly<Record<string, number | string>>;
