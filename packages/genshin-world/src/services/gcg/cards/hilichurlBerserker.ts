import { Element } from "#src/models/shared/Element";
import { createGcgHilichurlSummon } from "#src/services/gcg/effects/createGcgHilichurlSummon";

// Hilichurl Berserker, a Hilichurl summon (the wiki's Hilichurl Berserker)
export const hilichurlBerserker = createGcgHilichurlSummon(Element.Pyro);
