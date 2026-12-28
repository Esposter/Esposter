// The light a part's lofts give off, by which they are drawn: a window's or a lamp's while the lamps are lit, a
// Crystal's at every hour, or none
export const PartLight = { Glowing: "Glowing", Plain: "Plain", Shining: "Shining" } as const;
export type PartLight = (typeof PartLight)[keyof typeof PartLight];
