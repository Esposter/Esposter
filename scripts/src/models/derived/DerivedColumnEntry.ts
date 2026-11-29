import type { DerivedColumnDeclaration } from "@esposter/db-schema";

// A declared column as the generated set holds it: its declaration, and the database name of the table it sits on
export type DerivedColumnEntry = { table: string } & DerivedColumnDeclaration;
