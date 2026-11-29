import type { DerivedDeclaration } from "#src/models/derived/DerivedDeclaration";

// A column's declaration as its table collected it: the column's name, and the columns the value is read from
export type DerivedColumnDeclaration = { inputs: string[]; name: string } & DerivedDeclaration;
