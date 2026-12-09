import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { GILDED_DREAMS_ARTIFACT_SET_ID } from "#src/services/artifact/constants";
import {
  createGildedDreamsSetModule,
  GILDED_DREAMS_SOURCE,
} from "#src/services/artifact/sets/createGildedDreamsSetModule";
import { getArtifactSetBonus } from "#src/services/artifact/sets/getArtifactSetBonus.test";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { emitKitEvent } from "#src/services/kit/emitKitEvent";
import { getPassiveKit } from "#src/services/kit/getPassiveKit";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
// The buffs the wearer carries from the set
const getGildedBuffs = (kitEffectState: KitEffectState): KitBuff[] =>
  kitEffectState.effects.filter(
    (effect): effect is KitBuff => effect.kind === KitEffectKind.Buff && effect.source === GILDED_DREAMS_SOURCE,
  );

describe(createGildedDreamsSetModule, () => {
  const SAME_ELEMENT_CHARACTER_ID = 2;
  const PYRO_CHARACTER_ID = 3;
  const CRYO_CHARACTER_ID = 4;
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wearer: Combatant = createKitCombatant(
    TRAVELER_CHARACTER_ID,
    getPassiveKit(KIT, [
      createGildedDreamsSetModule(getArtifactSetBonus(statTables, GILDED_DREAMS_ARTIFACT_SET_ID, 4)),
    ]),
    { element: Element.Hydro },
  );
  const members = [
    wearer,
    createKitCombatant(SAME_ELEMENT_CHARACTER_ID, KIT, { element: Element.Hydro }),
    createKitCombatant(PYRO_CHARACTER_ID, KIT, { element: Element.Pyro }),
    createKitCombatant(CRYO_CHARACTER_ID, KIT, { element: Element.Cryo }),
  ];
  const characterIdCombatantMap = new Map(members.map((member) => [member.characterId, member]));
  // A reaction a member's strike set off on the enemy, as the team's kits hear it
  const triggerReaction = (striker: Combatant, context: ReturnType<typeof createKitTestContext>) => {
    emitKitEvent({ enemy, kind: KitEventKind.ReactionTriggered, reactions: [], striker }, context);
  };
  // The context of the team the reaction tests play, with the kit state given
  const createTeamContext = (kitEffectState: KitEffectState) =>
    createKitTestContext(wearer, {
      characterIdCombatantMap,
      kitEffectState,
      party: createParty([TRAVELER_CHARACTER_ID, SAME_ELEMENT_CHARACTER_ID, PYRO_CHARACTER_ID, CRYO_CHARACTER_ID]),
    });

  test("a reaction gives the wearer ATK +14% for each other member of its element and Elemental Mastery +50 for each member of another element, for eight seconds, from off the field too", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wearer, {
      characterIdCombatantMap,
      kitEffectState,
      party: createParty([SAME_ELEMENT_CHARACTER_ID, TRAVELER_CHARACTER_ID, PYRO_CHARACTER_ID, CRYO_CHARACTER_ID]),
    });

    triggerReaction(wearer, context);

    expect(getGildedBuffs(kitEffectState).map(({ amount, attribute }) => ({ amount, attribute }))).toStrictEqual([
      { amount: expect.closeTo(0.14), attribute: Attribute.AttackPercent },
      { amount: 100, attribute: Attribute.ElementalMastery },
    ]);

    stepKitSeconds(context, 8.1);

    expect(getGildedBuffs(kitEffectState)).toStrictEqual([]);
  });

  test("a reaction a member other than the wearer strikes gives the wearer nothing, and leaves its cooldown unstarted", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createTeamContext(kitEffectState);

    triggerReaction(takeOne(members, 2), context);

    expect(getGildedBuffs(kitEffectState)).toStrictEqual([]);

    triggerReaction(wearer, context);

    expect(getGildedBuffs(kitEffectState)).toHaveLength(2);
  });

  test("a reaction within eight seconds of the last gives nothing new, and one after them does", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createTeamContext(kitEffectState);

    triggerReaction(wearer, context);
    stepKitSeconds(context, 4);
    triggerReaction(wearer, context);
    const remainingSeconds = getGildedBuffs(kitEffectState).map(({ secondsRemaining }) => secondsRemaining);

    expect(remainingSeconds).toStrictEqual([expect.closeTo(4), expect.closeTo(4)]);

    stepKitSeconds(context, 4.1);
    triggerReaction(wearer, context);

    expect(getGildedBuffs(kitEffectState)).toHaveLength(2);
  });
});
