// The tables one statement level declares, each once. The occurrences the statement declares, and their levels, are
// Listed in `occurrences`, so a level's tables are read there and not here by scope
export interface ReadSetLevel {
  tables: string[];
}
