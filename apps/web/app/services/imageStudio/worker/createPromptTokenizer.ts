import { createPromptTurn } from "#src/services/imageStudio/worker/createPromptTurn";
import { Tokenizer } from "@huggingface/tokenizers";

// The prompt's token ids, from the tokenizer.json the model's files hold
export const createPromptTokenizer = (tokenizerJson: string): ((prompt: string) => number[]) => {
  /* oxlint-disable-next-line no-restricted-properties -- exception: free-text vocabulary, an ISO-shaped token must stay
     a string */
  const tokenizer = new Tokenizer(JSON.parse(tokenizerJson), {});
  return (prompt) => tokenizer.encode(createPromptTurn(prompt)).ids;
};
