import { Element } from "#src/models/shared/Element";

// Measured: gcsim v2.47.2 (MIT) escoffier/asc.go, Ascension 4's Hydro and Cryo RES shred by how many Hydro or Cryo
// Members the team holds, 0 to 55%, for 12 seconds, on each enemy her skill and burst hit
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/escoffier/asc.go
export const ASCENSION_4 = 4;
export const ASCENSION_4_RES_SHREDS = [0, 0.05, 0.1, 0.15, 0.55];
export const ASCENSION_4_SECONDS = 12;
export const ASCENSION_4_STATUS_ID = "escoffier-ascension-4-res-shred";
export const CONSTELLATION_1 = 1;
export const CONSTELLATION_1_CRITICAL_DAMAGE = 0.6;
export const CONSTELLATION_1_SECONDS = 15;
export const CONSTELLATION_1_STATUS_ID = "escoffier-constellation-1-cryo-crit-dmg";
export const CRYO_HYDRO_ELEMENTS: readonly Element[] = [Element.Cryo, Element.Hydro];
