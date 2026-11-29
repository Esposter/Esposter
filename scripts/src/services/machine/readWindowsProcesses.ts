import type { MachineProcess } from "#src/models/machine/MachineProcess";

import { checkIsMsysExecutable } from "#src/services/machine/checkIsMsysExecutable";
import { parseWindowsProcesses } from "#src/services/machine/parseWindowsProcesses";
import { readMsysProcesses } from "#src/services/machine/readMsysProcesses";
import { runMachineCommand } from "#src/services/machine/runMachineCommand";
import { getResultAsync } from "@esposter/shared";

// Windows lists processes through CIM, which keeps a parent's id after the parent has gone. Its command line is the
// Full one, as `ps` prints the args of a process on macOS, and its executable says whether the process is an MSYS one.
// The listing is JSON, one object per process, so no field is read by its place in a row. A missing path or command
// Line is written as an empty string
const WINDOWS_PROCESS_SCRIPT =
  "ConvertTo-Json -Compress -InputObject @(Get-CimInstance Win32_Process | Select-Object @{ Name = 'processId'; Expression = { $_.ProcessId } }, @{ Name = 'parentProcessId'; Expression = { $_.ParentProcessId } }, @{ Name = 'name'; Expression = { $_.Name } }, @{ Name = 'cpuTicks'; Expression = { $_.KernelModeTime + $_.UserModeTime } }, @{ Name = 'executablePath'; Expression = { [string]$_.ExecutablePath } }, @{ Name = 'commandLine'; Expression = { [string]$_.CommandLine } })";
// A Windows process list where each MSYS process carries its MSYS identity. An MSYS process whose identity cannot be
// Read is left out, and when Git's ps itself cannot be read the list is empty, so a tick sweeps nothing rather than a
// Live run
export const readWindowsProcesses = async (): Promise<MachineProcess[]> => {
  const windowsProcesses = (
    await getResultAsync(() =>
      runMachineCommand("powershell", ["-NoProfile", "-NonInteractive", "-Command", WINDOWS_PROCESS_SCRIPT]),
    )
  ).match(parseWindowsProcesses, (error) => {
    console.error(error);
    return [];
  });
  const msysExecutable = windowsProcesses.find(({ executablePath }) => checkIsMsysExecutable(executablePath));
  if (msysExecutable === undefined) return windowsProcesses;
  return (await getResultAsync(() => readMsysProcesses(msysExecutable.executablePath))).match(
    (msysProcesses) =>
      windowsProcesses.flatMap((windowsProcess): MachineProcess[] => {
        if (!checkIsMsysExecutable(windowsProcess.executablePath)) return [windowsProcess];
        const msys = msysProcesses.get(windowsProcess.processId);
        return msys === undefined ? [] : [{ ...windowsProcess, msys }];
      }),
    (error) => {
      console.error(error);
      return [];
    },
  );
};
