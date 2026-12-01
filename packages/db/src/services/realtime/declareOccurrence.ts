import type { ReadContext } from "#src/models/realtime/ReadContext";

// A table occurrence a level declares, once: its alias or name in the statement, and the table it reads
export const declareOccurrence = (context: ReadContext, occurrence: string, table: string) => {
  context.level.tables.push(table);
  if (
    context.declared.some(
      (declared) => declared.level === context.level && declared.occurrence === occurrence && declared.table === table,
    )
  )
    return;
  context.declared.push({ level: context.level, occurrence, table });
};
