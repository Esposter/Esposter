import { replaceCounted } from "#src/services/recreation/animeStudio/replaceCounted";
import { readFileSync, writeFileSync } from "node:fs";

// One exact edit: the search must occur `expected` times at the pinned commit, so a bumped commit fails here.
// The tree's text is CRLF where it is checked out with git's text=auto, so the edits match LF and the file keeps its
// Own line endings
export const patchFile = (path: string, edits: [search: string, replacement: string, expected: number][]): void => {
  const source = readFileSync(path, "utf8");
  const lineEnding = source.includes("\r\n") ? "\r\n" : "\n";
  const patched = edits.reduce(
    (text, [search, replacement, expected]) => replaceCounted(text, path, search, replacement, expected),
    source.replaceAll("\r\n", "\n"),
  );
  writeFileSync(path, patched.replaceAll("\n", lineEnding));
};
