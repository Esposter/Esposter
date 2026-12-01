import { checkIsRecord } from "@esposter/shared";
import { chunkKindOf, chunkKinds } from "drizzle-orm";

export const getNameValue = (chunk: unknown) =>
  chunkKindOf(chunk) === chunkKinds.name && checkIsRecord(chunk) && typeof chunk.value === "string"
    ? chunk.value
    : undefined;
