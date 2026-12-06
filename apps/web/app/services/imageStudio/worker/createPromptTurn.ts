// The chat turn Z-Image Turbo's text encoder reads its prompt in: the prompt as the user's turn, with the assistant's
// Turn opened. No measurement reads it, since the converter compares the graphs on one set of tokens
export const createPromptTurn = (prompt: string): string =>
  `<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`;
