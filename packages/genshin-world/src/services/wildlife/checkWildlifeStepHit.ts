import type { Wildlife } from "#src/models/wildlife/Wildlife";
import type { GroundPoint } from "genshin-engine";

import { WildlifeKind } from "#src/models/wildlife/WildlifeKind";
import { WildlifeState } from "#src/models/wildlife/WildlifeState";
import { checkBoarChargeHit } from "#src/services/wildlife/checkBoarChargeHit";
import { WILDLIFE_ESCAPE_RADIUS, WILDLIFE_ESCAPE_SECONDS, WILDLIFE_FLEE_SPEED } from "#src/services/wildlife/constants";
import { moveAlongHeading } from "#src/services/wildlife/moveAlongHeading";
import { setWildlifeState } from "#src/services/wildlife/setWildlifeState";
import { computeGroundDistance } from "genshin-engine";

// One fixed step of an animal's flight toward a target on the ground, the character's feet, or none, written into the
// Animal in place. An idle one within the escape radius of the target starts running, and a running one keeps running
// Until its escape time has passed. It is then idle again, or running again if the target is still in reach, and a
// Target that is gone leaves it running on its last heading until its time is up, then idle. Running is straight away
// From the target, at the flight speed. A struck one stays where it fell, its state and time unmoved. A boar charges
// Instead of running, as checkBoarChargeHit gives it, and returns whether its charge hit the target this step
export const checkWildlifeStepHit = (
  wildlife: Wildlife,
  target: GroundPoint | undefined,
  stepSeconds: number,
): boolean => {
  if (wildlife.state === WildlifeState.Struck) return false;
  wildlife.stateSeconds += stepSeconds;
  if (wildlife.kind === WildlifeKind.Boar && wildlife.state !== WildlifeState.Fleeing)
    return checkBoarChargeHit(wildlife, target, stepSeconds);
  const isInReach = target !== undefined && computeGroundDistance(target, wildlife.position) <= WILDLIFE_ESCAPE_RADIUS;
  if (wildlife.state === WildlifeState.Idle) {
    if (!isInReach) return false;
    setWildlifeState(wildlife, WildlifeState.Fleeing);
  } else if (wildlife.stateSeconds >= WILDLIFE_ESCAPE_SECONDS)
    setWildlifeState(wildlife, isInReach ? WildlifeState.Fleeing : WildlifeState.Idle);

  if (wildlife.state !== WildlifeState.Fleeing) return false;
  if (target !== undefined)
    wildlife.heading = Math.atan2(wildlife.position.x - target.x, wildlife.position.z - target.z);
  moveAlongHeading(wildlife.position, wildlife.heading, WILDLIFE_FLEE_SPEED, stepSeconds);
  return false;
};
