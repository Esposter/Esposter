import { is, StringChunk } from "drizzle-orm";

export const getParenthesisDelta = (chunk: unknown) => {
  if (!is(chunk, StringChunk)) return 0;
  return (chunk.value.match(/\(/gu)?.length ?? 0) - (chunk.value.match(/\)/gu)?.length ?? 0);
};
