// How a contributing row reaches the rows it moves: one column names the single target, or a JSON array names every
// Target above it
export const DerivedRelation = { Ancestors: "Ancestors", Foreign: "Foreign" } as const;
export type DerivedRelation = (typeof DerivedRelation)[keyof typeof DerivedRelation];
