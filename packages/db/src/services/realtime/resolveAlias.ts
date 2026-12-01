import type { AliasDeclaration } from "#src/models/realtime/AliasDeclaration";

import { tableMap } from "#src/services/realtime/tableMap";

// The table an alias names at a chunk: the innermost declaration of it whose region holds the chunk, else the table of
// That name in the schema, which is how an unaliased reference names its table
export const resolveAlias = (alias: string, index: number, declarations: AliasDeclaration[]) => {
  let found: AliasDeclaration | undefined;
  for (const declaration of declarations)
    if (
      declaration.alias === alias &&
      declaration.start <= index &&
      index < declaration.end &&
      (!found || declaration.start > found.start)
    )
      found = declaration;
  return found?.table ?? tableMap.get(alias);
};
