import { RESERVED_COLUMN_NAME } from "#shared/services/resource/sheet/column/constants";

// A row keys each cell by its column's name, so a file with two headers spelling one name — or a blank header whose
// `Column N` fallback matches a real one — would file both columns' cells under the one key and lose the first
// Column's values. Every importer reads its headers through here, so a repeat takes the first numbered suffix no
// Header already has, and the column form's own uniqueness rule then holds for imported sheets too. The reserved name
// Counts as already seen, so a header spelling it takes a suffix as a repeat does
export const getUniqueColumnNames = (sourceNames: string[]) => {
  const takenNames = new Set(sourceNames);
  const seenNames = new Set<string>([RESERVED_COLUMN_NAME]);
  return sourceNames.map((sourceName) => {
    if (!seenNames.has(sourceName)) {
      seenNames.add(sourceName);
      return sourceName;
    }

    let suffix = 2;
    while (takenNames.has(`${sourceName} (${suffix})`)) suffix++;
    const uniqueName = `${sourceName} (${suffix})`;
    takenNames.add(uniqueName);
    return uniqueName;
  });
};
