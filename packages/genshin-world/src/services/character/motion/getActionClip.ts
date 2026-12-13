import type { Kit } from "#src/models/kit/Kit";
import type { KitAction } from "#src/models/kit/KitAction";
import type { AnimationClip } from "three";

import { AttackTag } from "#src/models/combat/AttackTag";
import { getKitPlungeActions } from "#src/services/kit/getKitPlungeActions";
import { getKitSkillActions } from "#src/services/kit/getKitSkillActions";
import { LocomotionState } from "genshin-engine";

// Match the action the simulation actually started, including queued presses and variants. Packs can supply one
// Default for a family and override individual strikes without repeating the rest of the chain.
export const getActionClip = (
  clips: ReadonlyMap<string, AnimationClip>,
  kit: Kit,
  action: KitAction,
): AnimationClip | undefined => {
  const index = kit.normalAttacks.indexOf(action);
  if (index !== -1) return clips.get(AttackTag.NormalAttack + (index + 1)) ?? clips.get(AttackTag.NormalAttack);
  if (action === kit.chargedAttack || action === kit.chargedAttackVariant?.action)
    return clips.get(AttackTag.ChargedAttack);
  else if (action === kit.elementalBurst || action === kit.elementalBurstVariant?.action)
    return clips.get(AttackTag.ElementalBurst);
  else if (action === kit.dash) return clips.get(LocomotionState.Dash);
  else if (action === kit.jump) return clips.get(LocomotionState.Jump);
  else if (getKitSkillActions(kit).includes(action)) return clips.get(AttackTag.ElementalSkill);
  else if (action === kit.lowPlunge) return clips.get("LowPlunge") ?? clips.get("PlungeLanding");
  else if (action === kit.highPlunge) return clips.get("HighPlunge") ?? clips.get("PlungeLanding");
  else if (getKitPlungeActions(kit).includes(action)) return clips.get("PlungeLanding");
  return undefined;
};
