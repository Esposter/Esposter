import { MAX_PROMPT_TOKENS } from "#src/constants";

// A prompt, its system prefix counted, past the tokens the text encoder reads. It is refused before any model runs, so
// The text is never cut short
export class PromptTooLongError extends Error {
  constructor() {
    super(`A prompt is over the ${MAX_PROMPT_TOKENS} tokens the text encoder reads`);
    this.name = "PromptTooLongError";
  }
}
