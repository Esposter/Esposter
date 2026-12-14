import type { TableCharacter } from "#src/models/genshinAssets/kits/gcsim/TableCharacter";

// The characters of a table's literal between its outer braces, each with its line, or undefined where no such table
// Is declared
export const readTableBody = (lines: readonly string[], name: string): TableCharacter[] | undefined => {
  const declarationRegex = new RegExp(`^\\s*(?:var |const )?${name}\\s*(?:=|:=)\\s*\\[\\]`, "u");
  const start = lines.findIndex((line) => declarationRegex.test(line));
  if (start === -1) return undefined;
  const declaration = lines[start] ?? "";
  if (!declaration.includes("{")) return undefined;
  const body: TableCharacter[] = [];
  let depth = 0;
  for (let lineIndex = start; lineIndex < lines.length; lineIndex++) {
    const text = lines[lineIndex] ?? "";
    for (let position = lineIndex === start ? declaration.indexOf("{") : 0; position < text.length; position++) {
      const character = text.charAt(position);
      if (character === "{") {
        depth++;
        if (depth === 1) continue;
      }
      if (character === "}") {
        depth--;
        if (depth === 0) return body;
      }
      body.push({ char: character, line: lineIndex + 1 });
    }
    body.push({ char: "\n", line: lineIndex + 1 });
  }
  return undefined;
};
