import { Element } from "#src/models/shared/Element";
import { createGcgHilichurlSummon } from "#src/services/gcg/effects/createGcgHilichurlSummon";

// Cryo Hilichurl Shooter, a Hilichurl summon (the wiki's Cryo Hilichurl Shooter)
export const cryoHilichurlShooter = createGcgHilichurlSummon(Element.Cryo);
