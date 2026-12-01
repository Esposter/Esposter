import { SEQUENTIAL_LOOP_SHAPES } from "#src/services/oxlint/sequentialLoops/constants";

// A reason opening on one of the sequential-loops page's shapes, as `<shape>: <why here>`, the form the loop rule reads
export const checkOpensWithLoopShape = (reason: string): boolean =>
  SEQUENTIAL_LOOP_SHAPES.some((shape) => reason.startsWith(`${shape}: `));
