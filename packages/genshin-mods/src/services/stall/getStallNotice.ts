import { MINUTE_MILLISECONDS, STALL_MILLISECONDS } from "../constants";

export interface StalledWork {
  id: string;
  isAgent: boolean;
  label: string;
  silentMilliseconds: number;
}
// The prompt the session is sent once work has stalled: the threshold, each stalled piece by its label and ID with how
// Long it has been silent, then the three steps the session takes next
export const getStallNotice = (stalled: readonly StalledWork[]): string => {
  const lines = stalled.map(
    ({ id, isAgent, label, silentMilliseconds }) =>
      `- ${isAgent ? "Agent" : "Command"} "${label}" (${id}): silent for ${Math.floor(silentMilliseconds / MINUTE_MILLISECONDS)} minutes.`,
  );
  return [
    `Background work has stalled: no new output for ${Math.floor(STALL_MILLISECONDS / MINUTE_MILLISECONDS)} minutes or more.`,
    ...lines,
    "Three steps: inspect what each one waits on, stop it with TaskStop if it is stuck, then restart it narrower.",
  ].join("\n");
};
