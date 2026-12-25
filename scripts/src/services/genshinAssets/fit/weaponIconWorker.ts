import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";
import type { WeaponIconItem } from "#src/models/genshinAssets/fit/WeaponIconItem";
import type { WeaponIcon, WeaponShape } from "genshin-world";

import { readPublishedGameDataEntries } from "#src/services/gameData/readPublishedGameDataEntries";
import { fitWeaponIcon } from "#src/services/genshinAssets/fit/fitWeaponIcon";
import { PNG_EXTENSION } from "#src/services/genshinAssets/shared/constants";
import { join } from "node:path";
import { parentPort, workerData } from "node:worker_threads";

// A thread of the weapon icons' fit: its share's icons fitted one after another, each to its weapon's published shape,
// Posted back together
const { directory, items }: FitShard<WeaponIconItem> = workerData;
const shapes = await readPublishedGameDataEntries<WeaponShape>(
  "weaponShapes/models",
  items.map(({ id }) => String(id)),
);
const icons: [id: number, icon: WeaponIcon][] = [];
for (const { icon, id, isCatalyst } of items) {
  const path = join(directory, `${icon}${PNG_EXTENSION}`);
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so one
     icon is fitted at a time */
  icons.push([id, await fitWeaponIcon(path, shapes.get(String(id))?.stacks ?? [], isCatalyst)]);
}
parentPort?.postMessage(icons);
