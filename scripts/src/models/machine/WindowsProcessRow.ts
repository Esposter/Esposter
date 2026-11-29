import { z } from "zod";

// One process as the PowerShell listing writes it: its ids, its name, its CPU time in 100-nanosecond ticks, and its
// Executable and command line, which are empty where the process shows none
export interface WindowsProcessRow {
  commandLine: string;
  cpuTicks: number;
  executablePath: string;
  name: string;
  parentProcessId: number;
  processId: number;
}

export const windowsProcessRowSchema: z.ZodType<WindowsProcessRow> = z.object({
  commandLine: z.string(),
  cpuTicks: z.number(),
  executablePath: z.string(),
  name: z.string(),
  parentProcessId: z.number(),
  processId: z.number(),
});
