import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { createGcgActiveCharacterSwitch } from "#src/services/gcg/createGcgActiveCharacterSwitch";

import { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";
import { burningFlame } from "#src/services/gcg/cards/burningFlame";
import { catalyzingField } from "#src/services/gcg/cards/catalyzingField";
import { dendroCore } from "#src/services/gcg/cards/dendroCore";
import {
  GCG_BURNING_FLAME_ID,
  GCG_CATALYZING_FIELD_ID,
  GCG_CRYSTALLIZE_SHIELD,
  GCG_DENDRO_CORE_ID,
} from "#src/services/gcg/constants";
import { addGcgShield } from "#src/services/gcg/effects/addGcgShield";
import { placeGcgZoneCard } from "#src/services/gcg/effects/placeGcgZoneCard";
import { findGcgAdjacentCharacterIndex } from "#src/services/gcg/findGcgAdjacentCharacterIndex";
import { exhaustiveGuard, takeOne } from "@esposter/shared";

// The effects a reaction leaves that deal no DMG are these.
// The Frozen status goes on the character it hits, and the Shield goes to its user's active character.
// An Overloaded active character is forced to switch.
// The card a Burning, Bloom or Quicken leaves goes on its user's side.
// The side the reaction is made on is sourceSideIndex, and the one its character is on is `targetSideIndex`.
// The forced switch is switchActiveCharacter, handed in by the caller, since a switch's hooks can deal damage in turn.
export const applyGcgNonDamageReactionEffects = (
  duel: GcgDuel,
  sourceSideIndex: number,
  targetSideIndex: number,
  hit: GcgCharacterState,
  reaction: GcgReactionKind,
  switchActiveCharacter: ReturnType<typeof createGcgActiveCharacterSwitch>,
): void => {
  const sourceSide = takeOne(duel.sides, sourceSideIndex);
  const targetSide = takeOne(duel.sides, targetSideIndex);
  switch (reaction) {
    case GcgReactionKind.Bloom:
      placeGcgZoneCard(sourceSide.onstages, GCG_DENDRO_CORE_ID, dendroCore);
      break;
    case GcgReactionKind.Burning:
      placeGcgZoneCard(sourceSide.summons, GCG_BURNING_FLAME_ID, burningFlame);
      break;
    case GcgReactionKind.Crystallize: {
      const user = sourceSide.characters.at(sourceSide.activeIndex);
      if (user) addGcgShield(user, GCG_CRYSTALLIZE_SHIELD);
      break;
    }
    case GcgReactionKind.Frozen:
      hit.isFrozen = true;
      break;
    case GcgReactionKind.Overloaded:
      if (hit.hp > 0 && targetSide.characters.at(targetSide.activeIndex) === hit) {
        const nextIndex = findGcgAdjacentCharacterIndex(targetSide, targetSide.activeIndex, 1);
        if (nextIndex !== undefined) switchActiveCharacter(duel, targetSideIndex, nextIndex);
      }
      break;
    case GcgReactionKind.Quicken:
      placeGcgZoneCard(sourceSide.onstages, GCG_CATALYZING_FIELD_ID, catalyzingField);
      break;
    case GcgReactionKind.ElectroCharged:
    case GcgReactionKind.Melt:
    case GcgReactionKind.Superconduct:
    case GcgReactionKind.Swirl:
    case GcgReactionKind.Vaporize:
      break;
    default:
      exhaustiveGuard(reaction);
  }
};
