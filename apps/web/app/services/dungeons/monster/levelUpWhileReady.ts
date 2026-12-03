import type { Monster } from "#shared/models/dungeons/monster/Monster";

import { getLevelExperience } from "#src/services/dungeons/monster/getLevelExperience";
import { levelUp } from "#src/services/dungeons/monster/levelUp";

// A gain can clear several levels, so the monster levels until its experience falls short of the next one
export const levelUpWhileReady = (monster: Monster) => {
  let isLeveledUp = false;

  while (monster.status.experience >= getLevelExperience(monster.statistics.level)) {
    levelUp(monster);
    isLeveledUp = true;
  }

  return isLeveledUp;
};
