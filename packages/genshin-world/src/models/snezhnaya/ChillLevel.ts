// The chill levels of Snezhnaya's zones, as the wiki's Weather page names them, Subzero the worst
export const ChillLevel = { Cold: "Cold", Frigid: "Frigid", Subzero: "Subzero" } as const;
export type ChillLevel = (typeof ChillLevel)[keyof typeof ChillLevel];
