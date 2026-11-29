import { formatMachineLoad } from "#src/services/fleet/formatMachineLoad";
import { readMachineSample } from "#src/services/fleet/readMachineSample";

// The load a claim or a renewal writes onto its message: one sample of this machine, formatted for the queue
export const readMachineLoad = async (): Promise<string> => {
  const sample = await readMachineSample();
  return formatMachineLoad(sample.cpuPercentage, sample.gpuPercentage, sample.freeGigabytes, process.platform);
};
