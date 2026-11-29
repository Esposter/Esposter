import type { TodoMarker } from "#src/models/sweeps/todos/TodoMarker";

import { readGitGrepLines } from "#src/services/shared/readGitGrepLines";
import { TODO_EXCLUDED_PATHSPECS, TODO_MARKER } from "#src/services/sweeps/todos/constants";
import { getTodoMarkers } from "#src/services/sweeps/todos/getTodoMarkers";

const GREP_LINE_REGEX = /^(?<path>[^:]+):(?<line>\d+):(?<text>.*)$/u;
// Every marker in a tracked or untracked text file, read off `git grep`'s matching lines alone, so the cost follows the
// Markers rather than the size of the tree
export const readTodoMarkers = (): TodoMarker[] =>
  readGitGrepLines([
    "--untracked",
    "-I",
    "-n",
    "--fixed-strings",
    TODO_MARKER,
    "--",
    ".",
    ...TODO_EXCLUDED_PATHSPECS,
  ]).flatMap((grepLine) => {
    const { line, path, text } = GREP_LINE_REGEX.exec(grepLine)?.groups ?? {};
    if (line === undefined || path === undefined || text === undefined) return [];
    return getTodoMarkers(text).map((marker) => ({ ...marker, line: Number(line), path }));
  });
