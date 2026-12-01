import type { Comment } from "oxc-parser";

import { readVueSegments } from "#src/services/shared/readVueSegments";
import { VUE_PATH_REGEX, VUE_SCRIPT_FILENAME } from "#src/services/sweeps/directives/constants";
import { readScriptComments } from "#src/services/sweeps/directives/readScriptComments";

// A component's comments are its script's, since its template is markup the lint reads no directive from
export const readFileComments = (path: string, text: string): Comment[] | undefined => {
  if (!VUE_PATH_REGEX.test(path)) return readScriptComments(path, text);

  const comments: Comment[] = [];
  for (const { isScript, text: segmentText } of readVueSegments(text)) {
    if (!isScript) continue;

    const scriptComments = readScriptComments(VUE_SCRIPT_FILENAME, segmentText);
    if (scriptComments === undefined) return undefined;

    comments.push(...scriptComments);
  }
  return comments;
};
