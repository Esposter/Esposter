import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { DEFENDERS_WILL_ARTIFACT_SET_ID } from "#src/services/artifact/constants";
import { createDefendersWillSetModule } from "#src/services/artifact/sets/createDefendersWillSetModule";
import { getArtifactSetBonus } from "#src/services/artifact/sets/getArtifactSetBonus.test";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { describe, expect, test } from "vitest";

const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
const createCombatant = (deployedElements?: (Element | undefined)[]): Combatant =>
  createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT, { deployedElements });

describe(createDefendersWillSetModule, () => {
  const module = createDefendersWillSetModule(getArtifactSetBonus(statTables, DEFENDERS_WILL_ARTIFACT_SET_ID, 4));

  test("prices its wearer at 30% more Elemental RES to each different element its party holds", () => {
    expect.hasAssertions();

    expect(
      module.getPassiveBonuses?.(createCombatant([Element.Hydro, Element.Hydro, Element.Pyro]), 1, [], []),
    ).toStrictEqual([
      { amount: 0.3, attribute: Attribute.HydroResistance },
      { amount: 0.3, attribute: Attribute.PyroResistance },
    ]);
  });

  test("prices nothing for a wearer whose team holds no element", () => {
    expect.hasAssertions();

    expect(module.getPassiveBonuses?.(createCombatant([undefined]), 1, [], [])).toStrictEqual([]);
  });
});
