// The five kinds of server-derived column. Each has one database mechanism and one client rule, and the table's
// Declaration names the kind so the generated set and the row types read it from one place
export const DerivedKind = {
  Aggregate: "Aggregate",
  Assigned: "Assigned",
  Counter: "Counter",
  Function: "Function",
  Inherited: "Inherited",
} as const;
export type DerivedKind = (typeof DerivedKind)[keyof typeof DerivedKind];
