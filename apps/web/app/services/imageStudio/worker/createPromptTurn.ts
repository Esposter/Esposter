// The chat turn Z-Image Turbo's text encoder reads its prompt in: the prompt as the user's turn, with the assistant's
// Turn opened and thinking on. The converter's measurement against the reference pipeline is what checks it
export const createPromptTurn = (prompt: string): string =>
  `<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`;
