import { getParenthesisDelta } from "#src/services/realtime/getParenthesisDelta";

// The parenthesis depth in front of each chunk of a flat chunk array
export const computeDepths = (chunks: unknown[]) => {
  let depth = 0;
  return chunks.map((chunk) => {
    const current = depth;
    depth += getParenthesisDelta(chunk);
    return current;
  });
};
