import type { GcgCostSubject } from "#src/models/gcg/GcgCostSubject";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";

// Whether a cost is one King's Squire reduces: a Talent card's, or an Elemental Skill's
export const checkIsKingsSquireCost = (subject: GcgCostSubject): boolean =>
  subject.card?.kind === GcgCardKind.Talent || subject.skill?.kind === GcgSkillKind.ElementalSkill;
