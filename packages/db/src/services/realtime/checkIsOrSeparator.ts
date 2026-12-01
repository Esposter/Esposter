import { is, StringChunk } from "drizzle-orm";

// The separator between the branches of an `or`, which drizzle writes into the one flat chunk array its branches are
// Joined in
export const checkIsOrSeparator = (chunk: unknown) => is(chunk, StringChunk) && /\bor\b/iu.test(chunk.value);
