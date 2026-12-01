import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";

import { Element } from "#src/models/shared/Element";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { elementalResonanceWovenFlames } from "#src/services/gcg/cards/elementalResonanceWovenFlames";
import { elementalResonanceWovenIce } from "#src/services/gcg/cards/elementalResonanceWovenIce";
import { elementalResonanceWovenStone } from "#src/services/gcg/cards/elementalResonanceWovenStone";
import { elementalResonanceWovenThunder } from "#src/services/gcg/cards/elementalResonanceWovenThunder";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

// Plays a resonance card on a side whose characters have the given elements, and reports whether it may be played.
// It also reports the dice the side holds afterwards.
const playResonance = (module: GcgCardModule, elements: Element[]) => {
  const duel = createDuel([
    createSideState(
      elements.map((element, index) => createGcgCharacterState({ character: { element, id: index + 1 } })),
    ),
    createSideState([]),
  ]);
  const context: GcgEffectContext = { duel, sideIndex: 0 };
  const isPlayable = module.checkIsPlayable?.(context, undefined) === true;
  if (isPlayable) module.play?.(context, undefined);
  return { dice: takeOne(duel.sides, 0).dice, isPlayable };
};

describe("elementalResonance", () => {
  test.each([
    [Element.Cryo, elementalResonanceWovenIce],
    [Element.Electro, elementalResonanceWovenThunder],
    [Element.Pyro, elementalResonanceWovenFlames],
    [Element.Geo, elementalResonanceWovenStone],
  ])("is refused with one %s character, and with two it creates a die of that element", (element, module) => {
    expect.hasAssertions();
    expect(playResonance(module, [element, Element.Hydro])).toStrictEqual({ dice: [], isPlayable: false });
    expect(playResonance(module, [element, Element.Hydro, element])).toStrictEqual({
      dice: [element],
      isPlayable: true,
    });
  });
});
