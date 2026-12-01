import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

// A column the read's own select returns, under the name it returns it by. A select is read in the statement's top
// Level only, so its level is that level, SELECT_LEVEL, and is not stored
export interface ReadSelection extends Pick<ReadSetKey, "column" | "occurrence" | "table"> {
  selectedAs: string;
}
