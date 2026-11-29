import type { Versioned } from "#src/models/shared/overlay/Versioned";
import type { DerivedDraft } from "@esposter/db-schema";
import type { Except } from "type-fest";

// A row as an entry writes it. A row the client created has no version yet, and holds none until the server names one.
// Its tombstone is read whatever the table, so the overlay's generic reads of `deletedAt` type-check
export type Draft<TRow extends Versioned> = { version?: number } & DerivedDraft<Except<TRow, "version">> &
  Pick<Versioned, "deletedAt">;
