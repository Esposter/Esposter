import type { WindrisePlant } from "#src/models/windrise/WindrisePlant";

import { TREE_PREFAB_NAME_PART, TREE_STUMP_PREFAB_NAME_PART } from "#src/services/windrise/constants";

export const checkIsTreePrefab = ({ name }: WindrisePlant): boolean =>
  name.includes(TREE_PREFAB_NAME_PART) && !name.includes(TREE_STUMP_PREFAB_NAME_PART);
