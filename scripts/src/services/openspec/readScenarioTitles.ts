import { DELTA_SPECS_FOLDER, OPENSPEC_SPEC_FILE } from "#src/services/openspec/constants";
import { getScenarioTitle } from "#src/services/openspec/getScenarioTitle";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

// Every scenario title a change's delta holds, from each spec file under its `specs/` folder
export const readScenarioTitles = (changeDirectory: string): string[] => {
  const specsDirectory = join(changeDirectory, DELTA_SPECS_FOLDER);
  if (!existsSync(specsDirectory)) return [];
  // `readdir` answers with the platform's separator, which `OPENSPEC_SPEC_FILE` does not carry
  return (
    readdirSync(specsDirectory, { encoding: "utf8", recursive: true })
      .map((path) => path.replaceAll(sep, "/"))
      .filter((path) => path.endsWith(OPENSPEC_SPEC_FILE))
      .flatMap((path) => readFileSync(join(specsDirectory, path), "utf8").split(/\r?\n/u))
      .map((line) => getScenarioTitle(line))
      // oxlint-disable-next-line selector-ban/no-restricted-syntax -- title from its folder, empty between separators
      .filter((title) => title !== "")
  );
};
