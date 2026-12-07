import type { PluginState } from "claude-code";

import { SinStatusKind } from "../models/SinStatusKind";

// Every state value's initial, read by each file's atoms: the engine traces a state reference only to an atom made in
// The file that uses it, so each file makes its own and this is the one place their initials are written
export const InitialState: PluginState["genshin-mods"] = {
  backgroundWork: [],
  commission: { goal: "", openedAt: 0, tasks: [] },
  enabledMods: {
    commission: true,
    pulse: true,
    resin: true,
    sins: false,
    stall: true,
    veil: false,
    ward: true,
    waypoints: true,
  },
  isCommissionExpanded: false,
  isHandingOff: false,
  lastCacheRequestAt: 0,
  lastPrompt: "",
  lookupStreak: 0,
  now: 0,
  sinHistory: {},
  sinSession: 0,
  sinStatus: SinStatusKind.Unchecked,
  waypoints: [],
};
