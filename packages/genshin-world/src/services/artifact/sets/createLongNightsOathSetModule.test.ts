import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AttackTag } from "#src/models/combat/AttackTag";
import { LONG_NIGHTS_OATH_ARTIFACT_SET_ID } from "#src/services/artifact/constants";
import { createLongNightsOathSetModule } from "#src/services/artifact/sets/createLongNightsOathSetModule";
import { getArtifactSetBonus } from "#src/services/artifact/sets/getArtifactSetBonus.test";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { getPassiveKit } from "#src/services/kit/getPassiveKit";
import { hitKitEnemy } from "#src/services/kit/hitKitEnemy.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { describe, expect, test } from "vitest";

const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
const createWearer = (): Combatant =>
  createKitCombatant(
    TRAVELER_CHARACTER_ID,
    getPassiveKit(KIT, [
      createLongNightsOathSetModule(getArtifactSetBonus(statTables, LONG_NIGHTS_OATH_ARTIFACT_SET_ID, 4)),
    ]),
  );

describe(createLongNightsOathSetModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  // The DMG Bonus a strike of the given kind by the wearer adds as it stands, against the enemy
  const getStrikeBonus = (wearer: Combatant, attackTag: AttackTag, kitEffectState: KitEffectState) =>
    wearer.kit.getStrikeDamageBonus?.(
      createKitStrike(wearer, attackTag),
      enemy,
      createParty([TRAVELER_CHARACTER_ID]),
      kitEffectState.effects,
    ) ?? 0;

  test("the two-piece bonus raises Plunging Attack DMG by 25%, and no other attack's", () => {
    expect.hasAssertions();

    const wearer = {
      ...createWearer(),
      kit: getPassiveKit(KIT, [
        createLongNightsOathSetModule(getArtifactSetBonus(statTables, LONG_NIGHTS_OATH_ARTIFACT_SET_ID, 2)),
      ]),
    };
    const kitEffectState: KitEffectState = { effects: [] };

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.25);
    expect(getStrikeBonus(wearer, AttackTag.ChargedAttack, kitEffectState)).toBe(0);
  });

  test("a Plunging Attack's hit gives one stack, and a Charged Attack's or Elemental Skill's gives two, each stack raising Plunging Attack DMG by 15%", () => {
    expect.hasAssertions();

    const wearer = createWearer();
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wearer, { kitEffectState, party: createParty([TRAVELER_CHARACTER_ID]) });

    hitKitEnemy(enemy, wearer, AttackTag.PlungingAttack, context);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.15);

    hitKitEnemy(enemy, wearer, AttackTag.ChargedAttack, context);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.45);
  });

  test("each attack triggers its stacks once a second", () => {
    expect.hasAssertions();

    const wearer = createWearer();
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wearer, { kitEffectState, party: createParty([TRAVELER_CHARACTER_ID]) });

    hitKitEnemy(enemy, wearer, AttackTag.PlungingAttack, context);
    hitKitEnemy(enemy, wearer, AttackTag.PlungingAttack, context);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.15);

    stepKitSeconds(context, 1.05);
    hitKitEnemy(enemy, wearer, AttackTag.PlungingAttack, context);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.3);
  });

  test("the stacks cap at five, and a stack past the cap replaces the one that runs out first", () => {
    expect.hasAssertions();

    const wearer = createWearer();
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wearer, { kitEffectState, party: createParty([TRAVELER_CHARACTER_ID]) });

    hitKitEnemy(enemy, wearer, AttackTag.ElementalSkill, context);
    stepKitSeconds(context, 1.05);
    hitKitEnemy(enemy, wearer, AttackTag.ElementalSkill, context);
    stepKitSeconds(context, 1.05);
    hitKitEnemy(enemy, wearer, AttackTag.ElementalSkill, context);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.75);

    // The replacing stack lasts six seconds from its hit, so the other first stack is the one that runs out at six
    stepKitSeconds(context, 4.1);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.6);

    stepKitSeconds(context, 1);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBeCloseTo(0.3);
  });

  test("a hit the wearer strikes while another character stands on the field adds no stack", () => {
    expect.hasAssertions();

    const wearer = createWearer();
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wearer, {
      kitEffectState,
      party: createParty([OTHER_CHARACTER_ID, TRAVELER_CHARACTER_ID]),
    });

    hitKitEnemy(enemy, wearer, AttackTag.PlungingAttack, context);

    expect(getStrikeBonus(wearer, AttackTag.PlungingAttack, kitEffectState)).toBe(0);
  });
});
