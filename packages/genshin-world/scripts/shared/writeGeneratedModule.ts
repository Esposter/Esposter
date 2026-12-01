import formatterConfiguration from "@esposter/configuration/oxfmt";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "oxfmt";

// Writes a generator's one module, formatted, into a folder that is the generator's alone, cleared first. A module a
// Rename left behind would otherwise be built beside the current one, importing exports that no longer exist, and a
// Cache restoring an older build's folder in CI leaves one
export const writeGeneratedModule = async (
  packageDirectory: string,
  generatedDirectory: string,
  fileName: string,
  text: string,
) => {
  const { code } = await format(fileName, text, formatterConfiguration);
  const directory = join(packageDirectory, generatedDirectory);
  rmSync(directory, { force: true, recursive: true });
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, fileName), code);
};
