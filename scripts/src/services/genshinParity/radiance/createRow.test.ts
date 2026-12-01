import { describe } from "vitest";

// A one-row frame of grey pixels, as the raw red, green and blue bytes a shot is read in
export const createRow = (greys: number[]): Buffer => Buffer.from(greys.flatMap((grey) => [grey, grey, grey]));

describe.todo("createRow");
