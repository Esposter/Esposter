import { MoveColumnCommand } from "#shared/models/resource/sheet/commands/MoveColumnCommand";
import { BENCH_COLUMN_NAMES } from "#src/composables/resource/sheet/commands/BENCH_COLUMN_NAMES.bench";
import { benchRows1k, benchRows10k, benchRows100 } from "#src/composables/resource/sheet/commands/constants.bench";
import { createBenchDataSource } from "#src/composables/resource/sheet/commands/createBenchDataSource.bench";
import { setupCommandBench } from "#src/composables/resource/sheet/commands/setupCommandBench.bench";
import { takeOne } from "@esposter/shared";
import { describe } from "vitest";

// Worst case: move the first column to the last position, so every row's data is rebuilt.
const fromIndex = 0;
const toIndex = BENCH_COLUMN_NAMES.length - 1;
const createMoveCommand = () =>
  new MoveColumnCommand(
    fromIndex,
    toIndex,
    takeOne(BENCH_COLUMN_NAMES, fromIndex),
    takeOne(BENCH_COLUMN_NAMES, toIndex),
  );

describe(MoveColumnCommand, () => {
  setupCommandBench("move column 0→4, 100 rows", [
    {
      createCommand: createMoveCommand,
      createDataSource: () => createBenchDataSource(benchRows100),
      name: "move first column last",
    },
  ]);
  setupCommandBench("move column 0→4, 1000 rows", [
    {
      createCommand: createMoveCommand,
      createDataSource: () => createBenchDataSource(benchRows1k),
      name: "move first column last",
    },
  ]);
  setupCommandBench("move column 0→4, 10000 rows", [
    {
      createCommand: createMoveCommand,
      createDataSource: () => createBenchDataSource(benchRows10k),
      name: "move first column last",
    },
  ]);
});
