import { getSentenceEnd } from "#src/services/sweeps/genshinRecordingWait/getSentenceEnd";
import { getSentenceStart } from "#src/services/sweeps/genshinRecordingWait/getSentenceStart";

// The sentence a match sits in and the one before it, since a marker in either is the value's own note
export const getMarkedSentences = (text: string, index: number, length: number): string => {
  const start = getSentenceStart(text, index);
  const previousStart = start < 2 ? start : getSentenceStart(text, start - 2);
  return text.slice(previousStart, getSentenceEnd(text, index, length));
};
