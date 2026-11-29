import type { History } from "#src/models/history/History";

import { createHistory } from "#src/services/history/createHistory";
import { pushHistory } from "#src/services/history/pushHistory";
import { describe } from "vitest";

// The history of two edits, "a" then "b", under a bound of two
export const createTwoEditHistory = (): History<string> => pushHistory(pushHistory(createHistory<string>(2), "a"), "b");

describe.todo("createTwoEditHistory");
