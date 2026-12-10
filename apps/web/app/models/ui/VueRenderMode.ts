// The Vue render mode an app declares. Interop keeps the virtual-DOM renderer, which the client bundle needs while any
// Component still renders through it. Vapor-only forbids it, since every component then compiles as Vapor.
export const VueRenderMode = { Interop: "interop", VaporOnly: "vapor-only" } as const;
export type VueRenderMode = (typeof VueRenderMode)[keyof typeof VueRenderMode];
