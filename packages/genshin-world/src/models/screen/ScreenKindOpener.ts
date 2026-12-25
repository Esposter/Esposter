// How the world opens a screen kind that no Paimon menu entry or shortcut opens: by an interaction with the world (a
// Resident, a gadget, a trigger), from another screen, or, for the world itself, not at all
export const ScreenKindOpener = { Interaction: "Interaction", Screen: "Screen", World: "World" } as const;
export type ScreenKindOpener = (typeof ScreenKindOpener)[keyof typeof ScreenKindOpener];
