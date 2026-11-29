import { SKILL_GLYPHS_GENERATED_DIRECTORY } from "#src/services/genshinAssets/skillGlyphs/constants";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The generated folder is created on demand, so the first publish writes the loader map into a folder that
// Is not there yet
export const writeSkillGlyphsLoaderMap = (loaderMapSource: string): void => {
  mkdirSync(SKILL_GLYPHS_GENERATED_DIRECTORY, { recursive: true });
  writeFileSync(join(SKILL_GLYPHS_GENERATED_DIRECTORY, "SkillGlyphsLoaderMap.ts"), loaderMapSource);
};
