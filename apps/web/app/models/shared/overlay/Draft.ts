import type { Versioned } from "#src/models/shared/overlay/Versioned";
import type { DerivedKeys } from "@esposter/db-schema";
import type { Except } from "type-fest";

// A row as an entry writes it. A row the client created has no version yet, and holds none until the server names one.
// It names no derived key, since the server alone derives those. Its tombstone is read whatever the table, so the
// Overlay's generic reads of `deletedAt` type-check
export type Draft<TRow extends Versioned> = { version?: number } & Except<TRow, "version" | DerivedKeys<TRow>> &
  Pick<Versioned, "deletedAt">;
