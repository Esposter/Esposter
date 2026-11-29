import { createPromptTurn } from "#src/services/imageStudio/createPromptTurn";
import { PreTrainedTokenizer } from "@huggingface/transformers";

// The prompt's token ids, from the tokenizer.json the model's files hold
export const createPromptTokenizer = (tokenizerJson: string): ((prompt: string) => number[]) => {
  // oxlint-disable-next-line no-restricted-properties -- free-text vocabulary, an ISO-shaped token must stay a string
  const tokenizer = new PreTrainedTokenizer(JSON.parse(tokenizerJson), {});
  return (prompt) => [...tokenizer.encode(createPromptTurn(prompt))];
};
