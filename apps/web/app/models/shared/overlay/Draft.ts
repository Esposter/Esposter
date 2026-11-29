import type { Versioned } from "#src/models/shared/overlay/Versioned";
import type { DerivedDraft } from "@esposter/db-schema";
import type { Except } from "type-fest";

// A row as an entry writes it. A row the client created has no version yet, and holds none until the server names one.
// It names no derived key, since the server alone derives those
export type Draft<TRow extends Versioned> = { version?: number } & Except<DerivedDraft<TRow>, "version">;
