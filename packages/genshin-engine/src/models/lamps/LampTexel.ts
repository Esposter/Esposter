// What a lamp's run of the lamps' texture holds, a texel each: its place and one over its reach squared, its light and
// How steeply its cone fades, the way it looks and where that fade starts, the share of it a surface's own colour
// Takes, how many edges stop it with the row of its falloff (`LAMP_ROW_STEP`), how strongly it glints and how far it
// Wraps, the axis its shadow's square runs along with which row holds it (`createLampTexture`), and its edges after
// Them
export const LampTexel = { Place: 0, Light: 1, Direction: 2, Shape: 3, Shadow: 4, Edges: 5 } as const;
export type LampTexel = (typeof LampTexel)[keyof typeof LampTexel];
