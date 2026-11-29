import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readGitGrepLines } from "#src/services/shared/readGitGrepLines";

const CARRIAGE_RETURN_LINE_END = String.raw`\r$`;

// The tracked text files whose index entry ends a line with a carriage return and that `.gitattributes` does not ask
// For (`eol=crlf`). Such a file reads as modified on every checkout that normalises it, and a replay that touches it
// Stops on a dirty tree. `git grep --cached` reads the index's own blobs and skips a binary file by its NUL, where
// `git ls-files --eol` also stats and reads every file of the working tree for a column this does not use, which took
// Sixteen times as long on this tree.
export const readCrlfStoredPaths = (cwd: string = REPOSITORY_ROOT): string[] =>
  readGitGrepLines(
    ["--cached", "-I", "-l", "-P", CARRIAGE_RETURN_LINE_END, "--", ".", ":(exclude,attr:eol=crlf)"],
    cwd,
  );
