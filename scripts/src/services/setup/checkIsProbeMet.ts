import type { SetupEnvironment } from "#src/models/setup/SetupEnvironment";
import type { SetupProbe } from "#src/models/setup/SetupProbe";

// Whether a probe's command succeeds: it exits 0, and when the probe names an output, that output matches it too
export const checkIsProbeMet = (probe: SetupProbe, environment: SetupEnvironment): boolean => {
  const { status, stdout } = environment.run(probe.file, probe.args);
  return status === 0 && (probe.output === undefined || (stdout !== null && probe.output.test(stdout)));
};
