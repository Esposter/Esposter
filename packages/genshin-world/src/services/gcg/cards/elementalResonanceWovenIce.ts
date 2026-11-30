import { Element } from "#src/models/shared/Element";
import { createGcgElementalResonance } from "#src/services/gcg/effects/createGcgElementalResonance";

// Elemental Resonance: Woven Ice: a Cryo die is created.
// The card is played only with two Cryo characters in the deck.
export const elementalResonanceWovenIce = createGcgElementalResonance(Element.Cryo);
