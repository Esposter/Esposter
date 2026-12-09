import { MAX_PROMPT_TOKENS } from "#src/constants";

// A prompt, or the negative prompt, its system prefix counted, past the tokens the text encoder reads. It is refused
// Before any model runs, so the text is never cut short, and it says which of the two it was
export class PromptTooLongError extends Error {
  // Whether it was the negative prompt, rather than the prompt, that was too long
  readonly isNegative: boolean;

  constructor(isNegative: boolean) {
    super(
      `A ${isNegative ? "negative prompt" : "prompt"} is over the ${MAX_PROMPT_TOKENS} tokens the text encoder reads`,
    );
    this.name = "PromptTooLongError";
    this.isNegative = isNegative;
  }
}
