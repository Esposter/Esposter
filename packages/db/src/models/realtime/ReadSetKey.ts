import type { ReadSetColumn } from "#src/models/realtime/ReadSetColumn";

// One side of a join. `selectedAs` is the name the read's own select gives the column, when it selects it. `occurrence`
// Is the table occurrence the side reads, and the statement level it is read in, so an occurrence of a table is named
// Apart from another occurrence of it. The level is -1 for a subquery's selected column, whose own level the walk has
// Not opened, so no declared occurrence holds it and the side is never named by its rows
export interface ReadSetKey extends ReadSetColumn {
  level: number;
  occurrence: string;
  selectedAs?: string;
}
