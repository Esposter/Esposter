import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AttackTag } from "#src/models/combat/AttackTag";
import { AuraType } from "#src/models/combat/AuraType";
import { LAVAWALKER_ARTIFACT_SET_ID } from "#src/services/artifact/constants";
import { createLavawalkerSetModule } from "#src/services/artifact/sets/createLavawalkerSetModule";
import { getArtifactSetBonus } from "#src/services/artifact/sets/getArtifactSetBonus.test";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { createEnemyUnder } from "#src/services/enemy/createEnemyUnder.test";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { describe, expect, test } from "vitest";

const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(createLavawalkerSetModule, () => {
  const wearer = createKitCombatant(TRAVELER_CHARACTER_ID, KIT);
  const strike = createKitStrike(wearer, AttackTag.ElementalSkill);
  const party = createParty([TRAVELER_CHARACTER_ID]);

  test("raises the DMG of a strike on an enemy under Pyro by 35% from four pieces", () => {
    expect.hasAssertions();

    expect(
      createLavawalkerSetModule(getArtifactSetBonus(statTables, LAVAWALKER_ARTIFACT_SET_ID, 4)).getStrikeDamageBonus?.(
        strike,
        createEnemyUnder(enemyTables, AuraType.Pyro),
        party,
        [],
      ),
    ).toBeCloseTo(0.35);
  });

  test("raises no DMG on an enemy under another element or none", () => {
    expect.hasAssertions();

    const { getStrikeDamageBonus } = createLavawalkerSetModule(
      getArtifactSetBonus(statTables, LAVAWALKER_ARTIFACT_SET_ID, 4),
    );

    expect(getStrikeDamageBonus?.(strike, createEnemyUnder(enemyTables, AuraType.Electro), party, [])).toBe(0);
    expect(getStrikeDamageBonus?.(strike, createEnemyUnder(enemyTables), party, [])).toBe(0);
  });
});
