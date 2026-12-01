export const WAIT_REGEX =
  /\b(?:wait(?:s|ing)?\s+on|until|no|owed)\b[^.;,]{0,60}?\b(?:recordings?|stills?|clips?|measurements?|footage|videos?)\b|\brecordings?\s+owed\b/giu;
export const PROVISIONAL_REGEX =
  /\b(?:provisional\w*|estimat\w*|stands? (?:in|until|bare)|stand-?ins?|placeholders?|guess\w*|unmeasured|not yet measured)\b/iu;
export const COMMENT_MARKER_REGEX = /^[ \t]*(?:\/\/|\/\*|\*|<!--|\{\/\*)[ \t]?/gmu;
export const SENTENCE_BREAK_REGEX = /[.;]\s/gu;
export const REFERENCES_SOUGHT_REGEX = /references\s+sought/iu;
// The genshin-parity row of the ledgers index, whose Scope the recording-wait scan reads
export const GENSHIN_PARITY_LEDGER = "genshin-parity";
