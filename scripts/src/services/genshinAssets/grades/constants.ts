import { EXTRACTED_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { GradeId } from "genshin-world/definitions";
import { join } from "node:path";

// The profiles and their tables exported from the installed game, kept outside the repository and never shipped
export const GRADES_DIRECTORY: string = join(EXTRACTED_DIRECTORY, "grades");
// The environment profile the game sets over the place each grade is named by, whose table the grade is
export const GradeIdProfileNameMap: Readonly<Record<GradeId, string>> = {
  [GradeId.SnezhnogradStreets]: "ESP_Zd70_ZDB_GJY",
};
// What a grading table's texture is named by, and its texels along each side: its blue runs over as many square tiles
// Side by side, each with its red across and its green up
export const GRADE_TABLE_NAME_REGEX: RegExp = /^Stages_.+_LUT$/u;
export const GRADE_TABLE_SIZE = 16;
