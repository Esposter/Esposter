import type { GcgCostSubject } from "#src/models/gcg/GcgCostSubject";
import type { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import type { Element } from "#src/models/shared/Element";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { GcgCostKind } from "#src/models/gcg/GcgCostKind";

export const checkIsGcgReductionDue = (
  subject: GcgCostSubject,
  element: Element,
  skillKind: GcgSkillKind | undefined,
): boolean => {
  const isSkillOrTalent =
    skillKind === undefined
      ? subject.skill !== undefined || subject.card?.kind === GcgCardKind.Talent
      : subject.skill?.kind === skillKind;
  const isOfElement = subject.costs.some(
    (cost) =>
      (cost.kind === GcgCostKind.Dice && cost.element === element) ||
      (cost.kind === GcgCostKind.Matching && subject.element === element),
  );
  return isSkillOrTalent && isOfElement;
};
