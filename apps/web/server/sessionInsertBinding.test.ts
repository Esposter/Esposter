import type { Context } from "#server/trpc/context";

import { describe } from "vitest";

// How fabricated sessions become rows, registered by `createMockContext`. It holds the database's own `insert`,
// Bound before any test can spy on it, because a suite stubbing `db.insert` to make application code fail must
// Not also break the harness's bookkeeping. A suite with no database of its own — an app-side store or composable
// Test — leaves it unset and gets sessions that exist only as objects, which is all it reads
export const sessionInsertBinding: { insert?: Context["db"]["insert"] } = {};

describe.todo("sessionInsertBinding");
