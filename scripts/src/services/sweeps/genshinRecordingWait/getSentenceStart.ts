import { SENTENCE_BREAK_REGEX } from "#src/services/sweeps/genshinRecordingWait/constants";

export const getSentenceStart = (text: string, index: number): number => {
  const previous = [...text.slice(0, index).matchAll(SENTENCE_BREAK_REGEX)].at(-1);
  return previous === undefined ? 0 : previous.index + 2;
};
