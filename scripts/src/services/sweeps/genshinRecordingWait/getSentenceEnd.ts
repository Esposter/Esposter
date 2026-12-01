import { SENTENCE_BREAK_REGEX } from "#src/services/sweeps/genshinRecordingWait/constants";

export const getSentenceEnd = (text: string, index: number, length: number): number => {
  const next = text.slice(index + length).search(SENTENCE_BREAK_REGEX);
  return next === -1 ? text.length : index + length + next;
};
