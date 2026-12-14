import { describe } from "vitest";

// A session case mounts a whole world and unmounts it, which takes seconds, over the default timeout. A minute leaves
// The margin a machine shared with the suite's other files needs
export const SESSION_TEST_TIMEOUT_MS: number = Temporal.Duration.from({ minutes: 1 }).total("milliseconds");

describe.todo("constants");
