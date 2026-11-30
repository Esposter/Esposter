// A provisional value waits on a clip the roadmap's References sought list names. So a sentence that says a value waits
// On a recording, or names an owed one, must name that list too. Each match is reported as `line: phrase`.
// The comment markers go first, so a phrase wrapped across comment lines reads whole. A match's sentence is judged as
// A whole, with the list named anywhere in it.
const WAIT_ON_RECORDING_REGEX =
  /\bwait(?:s|ing)?\s+on\s+(?:a|an|one|the)\s+(?:[\w'-]+\s+){0,3}?(?:recording|still|clip)s?\b/giu;
const OWED_RECORDING_REGEX = /\bowed\s+(?:recording|still|clip)s?\b|\brecordings?\s+owed\b/giu;
// Blanks and tabs only, so a removed marker never takes its line break with it and each reported line keeps its number
const COMMENT_MARKER_REGEX = /^[ \t]*(?:\/\/|\/\*|\*|<!--|\{\/\*)[ \t]?/gmu;
const SENTENCE_BREAK_REGEX = /[.;]\s/gu;
const REFERENCES_SOUGHT = "References sought";

const getSentence = (text: string, index: number, length: number): string => {
  const previous = [...text.slice(0, index).matchAll(SENTENCE_BREAK_REGEX)].at(-1);
  const start = previous === undefined ? 0 : previous.index + 2;
  const next = text.slice(index + length).search(SENTENCE_BREAK_REGEX);
  const end = next === -1 ? text.length : index + length + next;
  return text.slice(start, end);
};

export const getRecordingWaits = (source: string): string[] => {
  const text = source.replaceAll(COMMENT_MARKER_REGEX, "");
  return [...text.matchAll(WAIT_ON_RECORDING_REGEX), ...text.matchAll(OWED_RECORDING_REGEX)]
    .toSorted((firstMatch, secondMatch) => firstMatch.index - secondMatch.index)
    .filter((match) => !getSentence(text, match.index, match[0].length).includes(REFERENCES_SOUGHT))
    .map((match) => `${text.slice(0, match.index).split("\n").length}: ${match[0].replaceAll(/\s+/gu, " ")}`);
};
