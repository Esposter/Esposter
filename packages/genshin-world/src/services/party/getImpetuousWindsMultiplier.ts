import type { ElementalResonance } from "#src/models/party/ElementalResonance";

import { Element } from "#src/models/shared/Element";

// The factor the deployed team's resonances multiply a value by under Impetuous Winds: the given one while the
// Anemo resonance holds, else none
export const getImpetuousWindsMultiplier = (
  elementalResonances: readonly ElementalResonance[],
  multiplier: number,
): number => (elementalResonances.includes(Element.Anemo) ? multiplier : 1);
