import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { useGcgSkill } from "#src/composables/gcg/useGcgSkill";
import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { declareGcgRoundEnd } from "#src/services/gcg/declareGcgRoundEnd";
import { listGcgActiveSkills } from "#src/services/gcg/effects/listGcgActiveSkills";
import { listGcgDiceSubsets } from "#src/services/gcg/listGcgDiceSubsets";
import { playGcgCard } from "#src/services/gcg/playGcgCard";
import { takeOne } from "@esposter/shared";

// The greedy policy a side takes its turn by.
// It plays the first hand card it can, else uses the first skill it can, else declares the round's end.
// A try is refused without changing the duel, so the first accepted one is the one the duel keeps.
// Only an unpayable one is tried again with other dice, as no other refusal turns on the dice.
export const takeGcgScriptedAction = (duel: GcgDuel, sideIndex: number): GcgActionResult => {
  const side = takeOne(duel.sides, sideIndex);
  const diceSubsets = listGcgDiceSubsets(side.dice.length);
  const targetIndices: (number | undefined)[] = [undefined, ...side.characters.map((_character, index) => index)];
  for (let handIndex = 0; handIndex < side.hand.length; handIndex++)
    for (const targetIndex of targetIndices)
      for (const dice of diceSubsets) {
        const result = playGcgCard(duel, sideIndex, handIndex, targetIndex, dice);
        if (result === GcgActionResult.Done) return result;
        else if (result !== GcgActionResult.Unpayable) break;
      }
  // The skills are tried burst first, then the elemental skill, then the normal attack, and a technique last
  const skillKindOrder: GcgSkillKind[] = [
    GcgSkillKind.ElementalBurst,
    GcgSkillKind.ElementalSkill,
    GcgSkillKind.NormalAttack,
    GcgSkillKind.Technique,
  ];
  const skills = listGcgActiveSkills(takeOne(side.characters, side.activeIndex)).toSorted(
    (firstSkill, secondSkill) => skillKindOrder.indexOf(firstSkill.kind) - skillKindOrder.indexOf(secondSkill.kind),
  );
  for (const skill of skills)
    for (const dice of diceSubsets) {
      const result = useGcgSkill(duel, sideIndex, skill.id, dice);
      if (result === GcgActionResult.Done) return result;
      else if (result !== GcgActionResult.Unpayable) break;
    }
  return declareGcgRoundEnd(duel, sideIndex, duel.rule);
};
