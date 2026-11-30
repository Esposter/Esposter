import type { BurstColors } from "#src/models/hud/BurstColors";

import { Element } from "#src/models/shared/Element";
import { ElementSightColorMap } from "#src/services/elementalSight/ElementSightColorMap";

// The burst button's tones for each element. Measured on `world-pickup.mkv`: the Anemo fill's bright tone, solved as
// The one colour at a third that turns the backdrop under the mobile client's burst into its fill both over green grass
// (70 s, #1d6c3f to #309d6b) and over blue water (80 s, #449be2 to #47bcea), and the Cryo and Geo discs charged in the
// PC client's keys layout (20 and 60 s), each read inside the disc clear of its icon and on its ring. The Cryo disc
// Reads darker over dark rock at 4 s (#5eb3df ringed in #87f0ff), so the game's disc lets some of what lies under it
// Through, which these opaque tones leave out. Provisional: the Anemo charged disc and every tone of the other four
// Elements, each charged disc the game's own hue for the element (`ElementSightColorMap`), which the Geo disc matches,
// And each bright tone that hue at 1.3 times, as the measured bright tones stand to their charged discs
export const ElementBurstColorsMap: Readonly<Record<Element, BurstColors>> = {
  [Element.Anemo]: { bright: "#50ffe1", charged: ElementSightColorMap[Element.Anemo] },
  [Element.Cryo]: { bright: "#abf6ff", charged: "#80c0dc" },
  [Element.Dendro]: { bright: "#a0ea3b", charged: ElementSightColorMap[Element.Dendro] },
  [Element.Electro]: { bright: "#ff9aff", charged: ElementSightColorMap[Element.Electro] },
  [Element.Geo]: { bright: "#fec325", charged: "#dd9c1a" },
  [Element.Hydro]: { bright: "#2494ff", charged: ElementSightColorMap[Element.Hydro] },
  [Element.Pyro]: { bright: "#ff4026", charged: ElementSightColorMap[Element.Pyro] },
};
