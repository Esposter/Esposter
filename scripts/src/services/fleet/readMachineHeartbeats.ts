import type { MachineHeartbeat } from "#src/models/fleet/MachineHeartbeat";

import { FLEET_LOCAL_MACHINE_PREFIX, MACHINE_REF_PREFIX } from "#src/services/fleet/constants";
import { parseMachineHeartbeat } from "#src/services/fleet/parseMachineHeartbeat";
import { readFleetRefMap } from "#src/services/fleet/readFleetRefMap";

// The latest heartbeat of every machine on the remote, by machine id
export const readMachineHeartbeats = (): Map<string, MachineHeartbeat> =>
  readFleetRefMap(MACHINE_REF_PREFIX, FLEET_LOCAL_MACHINE_PREFIX, ({ message }) => parseMachineHeartbeat(message));
