import type { Wildlife } from "#src/models/wildlife/Wildlife";
import type { GroundPoint } from "genshin-engine";

import { WildlifeState } from "#src/models/wildlife/WildlifeState";
import {
  WILDLIFE_CHARGE_CONTACT,
  WILDLIFE_CHARGE_REACH,
  WILDLIFE_CHARGE_SPEED,
} from "#src/services/wildlife/constants";
import { moveAlongHeading } from "#src/services/wildlife/moveAlongHeading";
import { setWildlifeState } from "#src/services/wildlife/setWildlifeState";
import { computeGroundDistance } from "genshin-engine";

// One fixed step of a boar's charge at the target, the character's feet, written into the boar in place. An idle boar
// In charge reach of the target starts charging, and a charging one moves straight at the target until it makes
// Contact, which is its one hit: the boar then runs off as a fleeing animal does, so its next charge waits until the
// Target is in reach again. A target out of reach, or none, ends the charge where the boar stands. Returns whether this
// Step's contact hit
export const checkBoarChargeHit = (boar: Wildlife, target: GroundPoint | undefined, stepSeconds: number): boolean => {
  const distance = target === undefined ? Number.POSITIVE_INFINITY : computeGroundDistance(target, boar.position);
  if (boar.state === WildlifeState.Idle) {
    if (distance <= WILDLIFE_CHARGE_REACH) setWildlifeState(boar, WildlifeState.Charging);
    return false;
  }
  if (distance > WILDLIFE_CHARGE_REACH || target === undefined) {
    setWildlifeState(boar, WildlifeState.Idle);
    return false;
  }
  if (distance <= WILDLIFE_CHARGE_CONTACT) {
    setWildlifeState(boar, WildlifeState.Fleeing);
    return true;
  }

  boar.heading = Math.atan2(target.x - boar.position.x, target.z - boar.position.z);
  moveAlongHeading(boar.position, boar.heading, WILDLIFE_CHARGE_SPEED, stepSeconds);
  return false;
};
