// A family of Everfrozen Earth's parts, which a witness render can draw in place of ours from the game's exports: its
// Ground, the soft light hung round its lamps, and all its lofts stand in for, from Snezhnograd's buildings to the
// Cliffs of ice
export const SnezhnayaPartFamily = { Ground: "Ground", Halos: "Halos", Lofts: "Lofts" } as const;
export type SnezhnayaPartFamily = (typeof SnezhnayaPartFamily)[keyof typeof SnezhnayaPartFamily];
