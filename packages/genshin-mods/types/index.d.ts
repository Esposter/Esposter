// The plugin's state contract, the one self-contained file the engine validates the module's `$.state` keys against,
// So the value types the modules share are declared here too, and a value set the mod also keeps as an enum is repeated
// Here by hand, with `src/models/stateContract.test-d.ts` holding the two equal
// One background agent or command the stall watch follows: its liveness is the modification time of `livenessPath`, or
// `startedAt` until that file is written, and `isTold` is set once the session has been told it has stalled
export interface BackgroundWork {
  id: string;
  isAgent: boolean;
  isTold: boolean;
  label: string;
  livenessPath: string;
  startedAt: number;
}

export interface Commission {
  goal: string;
  openedAt: number;
  tasks: CommissionTask[];
}

export interface CommissionTask {
  id: string;
  status: "completed" | "in_progress" | "pending";
  subject: string;
}
// Which mods are on, each switched by its own command and kept in the store as one record
export interface EnabledMods {
  commission: boolean;
  pulse: boolean;
  resin: boolean;
  sins: boolean;
  stall: boolean;
  veil: boolean;
  ward: boolean;
  waypoints: boolean;
}
// What the sins mod last found: its scores when the call answered, or why it could not score the last prompt
export type SinStatus = "answered" | "failed" | "no-key" | "node-too-old" | "unchecked";

export interface WardRecord {
  editedAt: number;
  sessionId: string;
}

declare module "claude-code" {
  interface PluginState {
    "genshin-mods": {
      backgroundWork: BackgroundWork[];
      commission: Commission;
      enabledMods: EnabledMods;
      isCommissionExpanded: boolean;
      isHandingOff: boolean;
      lastCacheRequestAt: number;
      lastPrompt: string;
      lookupStreak: number;
      now: number;
      // Keyed by sin name, the last evidence values of each sin in order
      sinHistory: Record<string, number[]>;
      sinSession: number;
      sinStatus: SinStatus;
      waypoints: string[];
    };
  }
}
