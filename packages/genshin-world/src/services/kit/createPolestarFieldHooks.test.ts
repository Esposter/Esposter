import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitEvent } from "#src/models/kit/KitEvent";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { addPolestarField } from "#src/services/kit/addPolestarField";
import { RADIANCE_STELLAR_CONDUCT_STATUS_ID } from "#src/services/kit/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitTestContext, stepKitSeconds } from "#src/services/kit/createKitTestContext.test";
import { createPolestarFieldHooks } from "#src/services/kit/createPolestarFieldHooks";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { emitKitEvent } from "#src/services/kit/emitKitEvent";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

const createEnemyAt = (x: number) => createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, position: { x, z: 0 } }, "");
// The DMG Bonus each buff of an attribute gives, in the order they were added
const buffAmounts = (kitEffectState: KitEffectState, attribute: Attribute) =>
  kitEffectState.effects.flatMap((effect) =>
    effect.kind === "buff" && effect.attribute === attribute ? [effect.amount] : [],
  );

describe(createPolestarFieldHooks, () => {
  const ORIGIN = { x: 0, z: 0 };
  const POLESTAR_TICK_SECONDS = 4;
  const STELLAR_CONDUCT = { element: Element.Cryo, reactionType: ReactionType.StellarConduct };

  const combatant: Combatant = {
    ascension: 0,
    attributes: computeCharacterAttributes([]),
    characterId: TRAVELER_CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: TRAVELER_KIT,
    level: 90,
  };
  // Applies an element to the enemy as a hit of the character on the field does
  const applyElement = (enemy: Enemy, element: Element): KitEvent => ({
    element,
    enemy,
    kind: KitEventKind.ElementApplied,
    striker: combatant,
  });

  test("the body inside a field has its Cryo and Electro DMG Bonus raised by 20% with no recorded hit", () => {
    expect.hasAssertions();

    const context = createKitTestContext(combatant, { body: createKitBody(ORIGIN) });
    addPolestarField(context.kitEffectState, TRAVELER_CHARACTER_ID, [STELLAR_CONDUCT], ORIGIN);

    stepKitSeconds(context, 1);

    expect(buffAmounts(context.kitEffectState, Attribute.CryoDamageBonus)).toStrictEqual([expect.closeTo(0.2, 9)]);
    expect(buffAmounts(context.kitEffectState, Attribute.ElectroDamageBonus)).toStrictEqual([expect.closeTo(0.2, 9)]);
  });

  test("a Cryo or Electro applied inside the field is a recorded hit, which the next tick's buff raises to 28% plus 1% for it", () => {
    expect.hasAssertions();

    const enemy = createEnemyAt(3);
    const context = createKitTestContext(combatant, {
      body: createKitBody(ORIGIN),
      enemyMap: new Map([[enemy.id, enemy]]),
    });
    addPolestarField(context.kitEffectState, TRAVELER_CHARACTER_ID, [STELLAR_CONDUCT], ORIGIN);
    emitKitEvent(applyElement(enemy, Element.Cryo), context);

    stepKitSeconds(context, POLESTAR_TICK_SECONDS + 1);

    expect(buffAmounts(context.kitEffectState, Attribute.CryoDamageBonus)).toStrictEqual([expect.closeTo(0.29, 9)]);
    expect(buffAmounts(context.kitEffectState, Attribute.ElectroDamageBonus)).toStrictEqual([expect.closeTo(0.29, 9)]);
  });

  test("a member's Radiance: Stellar-Conduct carries the count of hits the last tick took", () => {
    expect.hasAssertions();

    const enemy = createEnemyAt(3);
    const context = createKitTestContext(combatant, {
      body: createKitBody(ORIGIN),
      enemyMap: new Map([[enemy.id, enemy]]),
    });
    addPolestarField(context.kitEffectState, TRAVELER_CHARACTER_ID, [STELLAR_CONDUCT], ORIGIN);
    emitKitEvent(applyElement(enemy, Element.Cryo), context);
    emitKitEvent(applyElement(enemy, Element.Electro), context);

    stepKitSeconds(context, POLESTAR_TICK_SECONDS + 1);

    expect(
      findKitStatus(context.kitEffectState.effects, TRAVELER_CHARACTER_ID, RADIANCE_STELLAR_CONDUCT_STATUS_ID)?.stacks,
    ).toBe(2);
  });

  test("an element other than Cryo or Electro applied inside the field is not a recorded hit", () => {
    expect.hasAssertions();

    const enemy = createEnemyAt(3);
    const context = createKitTestContext(combatant, {
      body: createKitBody(ORIGIN),
      enemyMap: new Map([[enemy.id, enemy]]),
    });
    addPolestarField(context.kitEffectState, TRAVELER_CHARACTER_ID, [STELLAR_CONDUCT], ORIGIN);
    emitKitEvent(applyElement(enemy, Element.Pyro), context);

    stepKitSeconds(context, POLESTAR_TICK_SECONDS + 1);

    expect(buffAmounts(context.kitEffectState, Attribute.CryoDamageBonus)).toStrictEqual([expect.closeTo(0.2, 9)]);
  });

  test("a Cryo applied to an enemy outside the field is not a recorded hit", () => {
    expect.hasAssertions();

    const enemy = createEnemyAt(30);
    const context = createKitTestContext(combatant, {
      body: createKitBody(ORIGIN),
      enemyMap: new Map([[enemy.id, enemy]]),
    });
    addPolestarField(context.kitEffectState, TRAVELER_CHARACTER_ID, [STELLAR_CONDUCT], ORIGIN);
    emitKitEvent(applyElement(enemy, Element.Cryo), context);

    stepKitSeconds(context, POLESTAR_TICK_SECONDS + 1);

    expect(buffAmounts(context.kitEffectState, Attribute.CryoDamageBonus)).toStrictEqual([expect.closeTo(0.2, 9)]);
  });

  test.each<[string, number, boolean]>([
    ["standing inside the field puts every deployed member in", 0, true],
    ["standing outside the field puts no member in", 16, false],
  ])("the body %s Radiance: Stellar-Conduct", (_description, x, isInRadiance) => {
    expect.hasAssertions();

    const OTHER_CHARACTER_ID = 1;
    const context = createKitTestContext(combatant, {
      body: createKitBody({ x, z: 0 }),
      party: createParty([TRAVELER_CHARACTER_ID, OTHER_CHARACTER_ID]),
    });
    addPolestarField(context.kitEffectState, TRAVELER_CHARACTER_ID, [STELLAR_CONDUCT], ORIGIN);

    stepKitSeconds(context, 1);

    expect(
      [TRAVELER_CHARACTER_ID, OTHER_CHARACTER_ID].map((characterId) =>
        checkIsKitStatusActive(context.kitEffectState.effects, characterId, RADIANCE_STELLAR_CONDUCT_STATUS_ID),
      ),
    ).toStrictEqual([isInRadiance, isInRadiance]);
  });
});
