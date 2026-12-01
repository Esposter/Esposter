import type { DirectiveReading } from "#src/models/sweeps/directives/DirectiveReading";
import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";
import type { ScriptFile } from "#src/models/sweeps/directives/ScriptFile";

import { readFileComments } from "#src/services/sweeps/directives/readFileComments";
import { readFileDirectives } from "#src/services/sweeps/directives/readFileDirectives";

// Every directive the parser reads from the files; a file it cannot read is listed as unread instead
export const readDirectives = (files: ScriptFile[]): DirectiveReading => {
  const directives: DirectiveRecord[] = [];
  const unparsedPaths: string[] = [];
  for (const { path, text } of files) {
    const comments = readFileComments(path, text);
    if (comments === undefined) unparsedPaths.push(path);
    else directives.push(...readFileDirectives(path, comments));
  }
  return { directives, unparsedPaths };
};
