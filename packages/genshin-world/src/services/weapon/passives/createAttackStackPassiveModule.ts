import type { PassiveModule } from "#src/models/kit/PassiveModule";
import type { PassiveStack } from "#src/models/kit/PassiveStack";

import { checkIsNormalOrChargedAttack } from "#src/services/kit/checkIsNormalOrChargedAttack";
import { checkIsOwnDamageTaken } from "#src/services/kit/checkIsOwnDamageTaken";
import { addPassiveStack } from "#src/services/kit/effects/addPassiveStack";

const ATTACK_STACK_MAXIMUM_STACKS = 4;
const ATTACK_STACK_SECONDS = 6;

// A passive that stacks on each normal or charged attack hit its wielder deals, up to four stacks for six seconds
// Unless its rank gives its own maximum and seconds. One attack striking several enemies adds one stack between them,
// The cooldown holding back the rest
export const createAttackStackPassiveModule = (
  passive: Pick<PassiveStack, "cooldownSeconds" | "id" | "perStackBonuses">,
  {
    maximumStacks = ATTACK_STACK_MAXIMUM_STACKS,
    seconds = ATTACK_STACK_SECONDS,
  }: Partial<Pick<PassiveStack, "maximumStacks" | "seconds">> = {},
): PassiveModule => ({
  onKitEvent: (event, { kitEffectState }, combatant) => {
    if (!checkIsOwnDamageTaken(event, combatant) || !checkIsNormalOrChargedAttack(event.attackTag)) return;
    addPassiveStack(kitEffectState, combatant.characterId, { ...passive, maximumStacks, seconds });
  },
});
