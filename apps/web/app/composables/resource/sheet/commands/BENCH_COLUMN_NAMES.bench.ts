import { describe } from "vitest";

// The 5-column basis every table-editor bench fixture is generated against. It is its own file rather than a constant
// In `constants.bench`, which imports `generateBenchRows`: the derived fixtures call the generator at module init, so
// The generator reads this file without a cycle back through `constants.bench`
export const BENCH_COLUMN_NAMES = ["a", "b", "c", "d", "e"];

describe.todo("benchColumnNames");
