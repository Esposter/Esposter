import {
  COMMENT_MARKER_REGEX,
  PROVISIONAL_REGEX,
  REFERENCES_SOUGHT_REGEX,
  WAIT_REGEX,
} from "#src/services/sweeps/genshinRecordingWait/constants";
import { getMarkedSentences } from "#src/services/sweeps/genshinRecordingWait/getMarkedSentences";
import { getSentence } from "#src/services/sweeps/genshinRecordingWait/getSentence";

// A provisional value waits on a recording, still, clip or measurement of the game, or names an owed one. One pattern
// Finds it: a waiting cue, or `until`, `no` or `owed`, with a recording noun within sixty characters. A match needs a
// Provisional marker in its sentence or the one before it, since "until a clip finishes" is no wait in code, and a
// Sentence that names the roadmap's References sought list is passed over. The comment markers go first, so a phrase
// Wrapped across comment lines reads whole. Each match is reported as `line: phrase`.
export const getRecordingWaits = (source: string): string[] => {
  const text = source.replaceAll(COMMENT_MARKER_REGEX, "");
  return [...text.matchAll(WAIT_REGEX)]
    .filter(
      (match) =>
        !REFERENCES_SOUGHT_REGEX.test(getSentence(text, match.index, match[0].length)) &&
        PROVISIONAL_REGEX.test(getMarkedSentences(text, match.index, match[0].length)),
    )
    .map((match) => `${text.slice(0, match.index).split("\n").length}: ${match[0].replaceAll(/\s+/gu, " ")}`);
};
