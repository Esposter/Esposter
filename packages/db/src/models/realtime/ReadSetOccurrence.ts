// A table occurrence the statement declares: the alias or name it gives the table, the table, the statement level it is
// Declared in, and whether an equality of its own at that level scopes it. Two occurrences of one table are named
// Apart, so a table is table-wide when any of its occurrences is neither scoped nor named by its rows
export interface ReadSetOccurrence {
  isScoped: boolean;
  level: number;
  occurrence: string;
  table: string;
}
