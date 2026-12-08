import type { KitBehaviour } from "#src/models/kit/KitBehaviour";

export const VODYANITSA_CHARACTER_ID = 10_000_140;
// Vodyanitsa's behaviour: none of her own yet.
// Her four strikes, charged attack, plunges, Rechitativ: Sonorous Dawn and Koda: Sink With Thee are her record's alone.
// The Song of Ages Past her press starts, and its Horn of Spring's Call, are not built.
// Her record's hitmarks and areas are provisional, borrowed from donors' published records.
// Constellation 1 needs the ATK bonus each Song of Ages Past healing tick gives, which the kit does not build.
// Constellation 2 needs the CRIT DMG of Horn of Spring's Call's Two Voices and Song of Ages Past's extension, which the
// Kit does not build. Constellation 4 needs the Max HP and heal changes Song of Ages Past's healing makes, which the
// Kit does not build. Constellation 6 needs Two Voices on all members and the Stellar Swirl DMG they deal, which the
// Kit does not build
export const createVodyanitsaKitBehaviour = (): KitBehaviour => ({});
