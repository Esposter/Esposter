import { getResultAsync } from "@esposter/shared";
import { cp } from "node:fs/promises";

export const copyTemplate = (
  templateDirectory: string,
  copyDirectory: string,
): ReturnType<typeof getResultAsync<void>> =>
  getResultAsync(async () => cp(templateDirectory, copyDirectory, { recursive: true }));
