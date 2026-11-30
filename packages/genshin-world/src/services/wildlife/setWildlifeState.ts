import type { Wildlife } from "#src/models/wildlife/Wildlife";
import type { WildlifeState } from "#src/models/wildlife/WildlifeState";

export const setWildlifeState = (wildlife: Wildlife, state: WildlifeState): void => {
  wildlife.state = state;
  wildlife.stateSeconds = 0;
};
