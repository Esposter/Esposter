import type { MachineProfile } from "#src/models/fleet/MachineProfile";

import { MACHINE_PROFILE_PATH } from "#src/services/fleet/constants";
import { parseMachineProfile } from "#src/services/fleet/parseMachineProfile";
import { matchNotFound } from "#src/services/shared/matchNotFound";
import { readFileSync } from "node:fs";

// The machine's profile, or undefined when it has none yet or the file is not a profile. A file that exists and cannot
// Be read is an error, not a missing profile, so the read itself decides which it is
export const readMachineProfile = (): MachineProfile | undefined =>
  matchNotFound(
    () => readFileSync(MACHINE_PROFILE_PATH, "utf8"),
    parseMachineProfile,
    () => undefined,
  );
