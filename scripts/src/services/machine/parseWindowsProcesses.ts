import type { WindowsProcess } from "#src/models/machine/WindowsProcess";

import { windowsProcessRowSchema } from "#src/models/machine/WindowsProcessRow";
import { WINDOWS_TICKS_PER_SECOND } from "#src/services/machine/constants";
import { normalizeProcessName } from "#src/services/machine/normalizeProcessName";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { getResult } from "@esposter/shared";
import { z } from "zod";

// The PowerShell listing is a JSON array with one object per process, so each field is read by its name
export const parseWindowsProcesses = (output: string): WindowsProcess[] =>
  getResult(() => z.array(windowsProcessRowSchema).parse(parseMachineJson(output))).match(
    (rows) =>
      rows.map(({ commandLine, cpuTicks, executablePath, name, parentProcessId, processId }) => ({
        commandLine,
        cpuSeconds: cpuTicks / WINDOWS_TICKS_PER_SECOND,
        executablePath,
        name: normalizeProcessName(name),
        parentProcessId,
        processId,
      })),
    // A listing that is not a process list reads as none, so a tick sweeps nothing rather than a live run
    () => [],
  );
