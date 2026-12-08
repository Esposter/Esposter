import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";

import { traceWeaponIcon } from "#src/services/genshinAssets/fit/traceWeaponIcon";
import { PNG_EXTENSION } from "#src/services/genshinAssets/shared/constants";
import { readPngNames } from "#src/services/genshinAssets/shared/readPngNames";
import { join } from "node:path";

// The outline of each weapon row whose icon the folder paints, by the row's id. An icon many rows name is traced once,
// And a row whose icon is missing from the folder or painted nowhere is left out
export const getWeaponIconOutlines = async (
  rows: Pick<ExcelWeaponRow, "icon" | "id">[],
  directory: string,
): Promise<Record<string, [number, number][][]>> => {
  const iconNames = new Set(readPngNames(directory));
  const icons = [...new Set(rows.map(({ icon }) => icon))].filter((icon) => iconNames.has(icon));
  const iconLoopsMap = new Map(
    await Promise.all(
      icons.map(async (icon) => [icon, await traceWeaponIcon(join(directory, `${icon}${PNG_EXTENSION}`))] as const),
    ),
  );
  return Object.fromEntries(
    rows.flatMap(({ icon, id }) => {
      const loops = iconLoopsMap.get(icon) ?? [];
      return loops.length > 0 ? [[String(id), loops]] : [];
    }),
  );
};
