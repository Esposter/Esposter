export const ModName = {
  Commission: "commission",
  Pulse: "pulse",
  Resin: "resin",
  Sins: "sins",
  Stall: "stall",
  Veil: "veil",
  Ward: "ward",
  Waypoints: "waypoints",
} as const;
export type ModName = (typeof ModName)[keyof typeof ModName];

export const ModNames: readonly ModName[] = Object.values(ModName);
