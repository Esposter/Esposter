import { is, StringChunk } from "drizzle-orm";

export const getOperatorText = (chunk: unknown) =>
  is(chunk, StringChunk) ? chunk.value.replaceAll(/[()]/gu, "").trim().toLowerCase() : undefined;
