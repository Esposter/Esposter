import type { AliasDeclaration } from "#src/models/realtime/AliasDeclaration";

import { getDeclaredAlias } from "#src/services/realtime/getDeclaredAlias";

export const computeAliasDeclarations = (chunks: unknown[], depths: number[]) =>
  chunks.flatMap((_chunk, index): AliasDeclaration[] => {
    const declared = getDeclaredAlias(chunks, index);
    if (!declared) return [];
    const depth = depths[index] ?? 0;
    let start = index;
    while (start > 0 && (depths[start - 1] ?? 0) >= depth) start -= 1;
    let end = index + 1;
    while (end < chunks.length && (depths[end] ?? 0) >= depth) end += 1;
    return [{ ...declared, end, start }];
  });
