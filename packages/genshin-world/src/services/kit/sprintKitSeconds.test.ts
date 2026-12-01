import type { KitContext } from "#src/models/kit/KitContext";
import type { KitState } from "#src/models/kit/KitState";

import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { SPRINT_INPUT } from "#src/services/kit/constants.test";
import { stepKit } from "#src/services/kit/stepKit";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { createStamina, STAMINA_MAX } from "genshin-engine";
import { describe } from "vitest";

// The given seconds of sprint stepped through the character on the field's own kit at the fixed step, as the world
// Steps its kit, and not the effects, which stepKitSeconds steps on their own
export const sprintKitSeconds = (context: KitContext, kitState: KitState, seconds: number) => {
  const { activeCombatant, party } = context;
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++)
    stepKit(
      kitState,
      activeCombatant.kit,
      SPRINT_INPUT,
      getPartyMember(party, activeCombatant.characterId),
      createStamina(STAMINA_MAX),
      FIXED_STEP_SECONDS,
      [],
      context,
    );
};

describe.todo("sprintKitSeconds");
