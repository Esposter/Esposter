export const Lifecycle = { Create: "Create", NextTick: "NextTick", Shutdown: "Shutdown", Update: "Update" } as const;
export type Lifecycle = (typeof Lifecycle)[keyof typeof Lifecycle];
