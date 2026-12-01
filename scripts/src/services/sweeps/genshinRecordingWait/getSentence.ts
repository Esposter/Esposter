import { getSentenceEnd } from "#src/services/sweeps/genshinRecordingWait/getSentenceEnd";
import { getSentenceStart } from "#src/services/sweeps/genshinRecordingWait/getSentenceStart";

export const getSentence = (text: string, index: number, length: number): string =>
  text.slice(getSentenceStart(text, index), getSentenceEnd(text, index, length));
