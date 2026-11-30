import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { GameTextKey } from "genshin-text";

// Each kind of skill by the card game's own word for it, as its skill tag table names it
export const GcgSkillKindGameTextKeyMap = {
  [GcgSkillKind.ElementalBurst]: GameTextKey.GcgSkillTagElementalBurst,
  [GcgSkillKind.ElementalSkill]: GameTextKey.GcgSkillTagElementalSkill,
  [GcgSkillKind.NormalAttack]: GameTextKey.GcgSkillTagNormalAttack,
  [GcgSkillKind.Passive]: GameTextKey.GcgSkillTagPassive,
  [GcgSkillKind.Technique]: GameTextKey.GcgSkillTagTechnique,
} as const satisfies Record<GcgSkillKind, GameTextKey>;
