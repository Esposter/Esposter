import type { Register } from "claude-code";

import { registerBand } from "./services/band/registerBand";
import { registerCommission } from "./services/commission/registerCommission";
import { registerDelegation } from "./services/delegation/registerDelegation";
import { registerWorkflowGuard } from "./services/delegation/registerWorkflowGuard";
import { registerDiskScan } from "./services/diskScan/registerDiskScan";
import { registerLifecycle } from "./services/registerLifecycle";
import { registerSins } from "./services/sins/registerSins";
import { registerStallWatch } from "./services/stall/registerStallWatch";
import { registerVeil } from "./services/veil/registerVeil";
import { registerWard } from "./services/ward/registerWard";
import { registerWholeIndex } from "./services/ward/registerWholeIndex";

export const register: Register = (on, options) => {
  // The plugin's typesafe_key option, empty when it is not set.
  // Without it, the sins readers fall back to the TYPESAFE_API_KEY variable.
  const typeSafeKey = typeof options.typesafe_key === "string" ? options.typesafe_key : "";
  registerBand(on, typeSafeKey);
  registerCommission(on);
  registerDelegation(on);
  registerDiskScan(on);
  registerLifecycle(on, typeSafeKey);
  registerSins(on, typeSafeKey);
  registerStallWatch(on);
  registerVeil(on);
  registerWard(on);
  registerWholeIndex(on);
  registerWorkflowGuard(on);
};
