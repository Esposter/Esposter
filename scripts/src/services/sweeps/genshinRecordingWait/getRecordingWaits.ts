// A provisional value waits on a recording, still, clip or measurement of the game, or names an owed one. One pattern
// Finds it: a waiting cue, or `until`, `no` or `owed`, with a recording noun within sixty characters. A match needs a
// Provisional marker in its sentence or the one before it, since "until a clip finishes" is no wait in code, and a
// Sentence that names the roadmap's References sought list is passed over. The comment markers go first, so a phrase
// Wrapped across comment lines reads whole. Each match is reported as `line: phrase`.
const WAIT_REGEX =
  /\b(?:wait(?:s|ing)?\s+on|until|no|owed)\b[^.;,]{0,60}?\b(?:recordings?|stills?|clips?|measurements?|footage|videos?)\b|\brecordings?\s+owed\b/giu;
const PROVISIONAL_REGEX =
  /\b(?:provisional\w*|estimat\w*|stands? (?:in|until|bare)|stand-?ins?|placeholders?|guess\w*|unmeasured|not yet measured)\b/iu;
const COMMENT_MARKER_REGEX = /^[ \t]*(?:\/\/|\/\*|\*|<!--|\{\/\*)[ \t]?/gmu;
const SENTENCE_BREAK_REGEX = /[.;]\s/gu;
const REFERENCES_SOUGHT_REGEX = /references\s+sought/iu;

const getSentenceStart = (text: string, index: number): number => {
  const previous = [...text.slice(0, index).matchAll(SENTENCE_BREAK_REGEX)].at(-1);
  return previous === undefined ? 0 : previous.index + 2;
};

const getSentenceEnd = (text: string, index: number, length: number): number => {
  const next = text.slice(index + length).search(SENTENCE_BREAK_REGEX);
  return next === -1 ? text.length : index + length + next;
};

const getSentence = (text: string, index: number, length: number): string =>
  text.slice(getSentenceStart(text, index), getSentenceEnd(text, index, length));

// The sentence a match sits in and the one before it, since a marker in either is the value's own note
const getMarkedSentences = (text: string, index: number, length: number): string => {
  const start = getSentenceStart(text, index);
  const previousStart = start < 2 ? start : getSentenceStart(text, start - 2);
  return text.slice(previousStart, getSentenceEnd(text, index, length));
};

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
