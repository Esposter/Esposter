import type { SpecialResonance } from "#src/models/party/SpecialResonance";
import type { Element } from "#src/models/shared/Element";

// A resonance a deployed team gives: an element two of its members share, or a special resonance
export type ElementalResonance = Element | SpecialResonance;
