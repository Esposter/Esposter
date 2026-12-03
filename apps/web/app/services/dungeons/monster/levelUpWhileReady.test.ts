import { MonsterKey } from "#shared/models/dungeons/keys/MonsterKey";
import { Monster } from "#shared/models/dungeons/monster/Monster";
import { getLevelExperience } from "#src/services/dungeons/monster/getLevelExperience";
import { levelUpWhileReady } from "#src/services/dungeons/monster/levelUpWhileReady";
import { describe, expect, test } from "vitest";

describe(levelUpWhileReady, () => {
  test("a monster short of its next level stays where it is", () => {
    expect.hasAssertions();

    const monster = new Monster(MonsterKey.Iguanignite);
    const { level } = monster.statistics;
    monster.status.experience = getLevelExperience(level) - 1;

    expect(levelUpWhileReady(monster)).toBe(false);
    expect(monster.statistics.level).toBe(level);
  });

  test("a gain that clears two levels levels twice and keeps what is left over", () => {
    expect.hasAssertions();

    const monster = new Monster(MonsterKey.Iguanignite);
    const { level } = monster.statistics;
    monster.status.experience = getLevelExperience(level) + getLevelExperience(level + 1) + 1;

    expect(levelUpWhileReady(monster)).toBe(true);
    expect(monster.statistics.level).toBe(level + 2);
    expect(monster.status.experience).toBe(1);
  });
});
