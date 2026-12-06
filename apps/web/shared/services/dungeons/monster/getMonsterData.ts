import type { MonsterKey } from "#shared/models/dungeons/keys/MonsterKey";

import { monstersData } from "#shared/assets/dungeons/data/monstersData";
import { getByField } from "#shared/services/dungeons/getByField";

// A species is keyed by its key rather than an id, and getByField gives the copy: a monster's statistics and status are
// What gameplay goes on to change, and they must never reach the species every later monster is built from
export const getMonsterData = (key: MonsterKey) => getByField(monstersData, "key", key, getMonsterData.name);
