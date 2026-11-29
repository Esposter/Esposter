import { PreTrainedTokenizer } from "@huggingface/transformers";

// The chat turn Z-Image Turbo's text encoder reads its prompt in: the prompt as the user's turn, with the assistant's
// Turn opened and thinking on. The converter's measurement against the reference pipeline is what checks it
const createPromptTurn = (prompt: string): string => `<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`;

// The prompt's token ids, from the tokenizer.json the model's files hold. A tokenizer file holds no dates, so reviving
// Them would change nothing it reads
export const createPromptTokenizer = (tokenizerJson: string): ((prompt: string) => number[]) => {
  // oxlint-disable-next-line no-restricted-properties -- a tokenizer file holds no dates, so there is nothing to revive
  const tokenizer = new PreTrainedTokenizer(JSON.parse(tokenizerJson), {});
  return (prompt) => [...tokenizer.encode(createPromptTurn(prompt))];
};
