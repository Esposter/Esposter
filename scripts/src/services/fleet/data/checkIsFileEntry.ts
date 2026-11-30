import type { FileEntry } from "#src/models/fleet/data/FileEntry";

import { checkIsRecord } from "@esposter/shared";

export const checkIsFileEntry = (value: unknown): value is FileEntry =>
  checkIsRecord(value) &&
  "name" in value &&
  typeof value.name === "string" &&
  "size" in value &&
  typeof value.size === "number" &&
  "mtime" in value &&
  typeof value.mtime === "number";
