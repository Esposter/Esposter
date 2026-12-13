import type { CharacterTalentKit } from "#src/models/character/CharacterTalentKit";

import { createTestCharacter } from "#src/composables/createTestCharacter.test";
import { CombatTalent } from "#src/models/character/CombatTalent";
import { createParty } from "#src/services/party/createParty";
import { createPartyMember } from "#src/services/party/createPartyMember";
import { useWorldExpeditionStore } from "#src/store/progression/expedition";
import { startTestWorldParty } from "#src/store/progression/party.fixture";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldExpeditionStore, () => {
  test("a character's passives open at its ascension, and a character down is listed as down", () => {
    expect.hasAssertions();

    const ACTIVE_ID = 1;
    const DOWN_ID = 2;
    const ASCENDED_PHASE = 1;
    const LOCKED_PHASE = ASCENDED_PHASE + 1;
    // One step above the ascension: a store reading the level for the ascension opens the locked passive too
    const ACTIVE_LEVEL = ASCENDED_PHASE + 1;
    const PHASE_ZERO_GROUP_ID = 101;
    const PHASE_ONE_GROUP_ID = 102;
    const PHASE_TWO_GROUP_ID = 103;
    const talentKit: CharacterTalentKit = {
      characterId: ACTIVE_ID,
      passives: [
        { nameTextId: "nameTextId", phase: 0, proudSkillGroupId: PHASE_ZERO_GROUP_ID },
        { nameTextId: "nameTextId", phase: ASCENDED_PHASE, proudSkillGroupId: PHASE_ONE_GROUP_ID },
        { nameTextId: "nameTextId", phase: LOCKED_PHASE, proudSkillGroupId: PHASE_TWO_GROUP_ID },
      ],
      talentGroupIds: {
        [CombatTalent.ElementalBurst]: 0,
        [CombatTalent.ElementalSkill]: 0,
        [CombatTalent.NormalAttack]: 0,
      },
      talentNames: {},
    };
    const active = { ...createTestCharacter(ACTIVE_ID), ascension: ASCENDED_PHASE, level: ACTIVE_LEVEL };
    const down = createTestCharacter(DOWN_ID);
    const party = createParty([ACTIVE_ID, DOWN_ID]);
    party.characterIdMemberMap.set(DOWN_ID, { ...createPartyMember(), healthShare: 0 });
    startTestWorldSession({ characterTalentKits: [talentKit] });
    startTestWorldParty({ characters: [active, down], party });
    const worldExpeditionStore = useWorldExpeditionStore();
    const { characterPassiveGroupIdMap, downCharacterIds } = storeToRefs(worldExpeditionStore);

    expect(characterPassiveGroupIdMap.value.get(ACTIVE_ID)).toStrictEqual(
      new Set([PHASE_ONE_GROUP_ID, PHASE_ZERO_GROUP_ID]),
    );
    expect(downCharacterIds.value).toStrictEqual(new Set([DOWN_ID]));
  });
});
