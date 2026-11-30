import type { Locomotion } from "genshin-engine";

import { IMPETUOUS_WINDS_MOVEMENT_SPEED } from "#src/services/party/constants";
import { getMovementSpeedLocomotion } from "#src/services/party/getMovementSpeedLocomotion";

// The locomotion a character under Impetuous Winds moves by: its walking, running, sprinting and dashing speeds raised
// By its Movement SPD, the movements the Movement Speed page of the Genshin Impact Wiki says it alters. A jump's air
// Speed carries the ground speed it left, so a jump is raised too
export const getImpetuousWindsLocomotion = (locomotion: Locomotion): Locomotion =>
  getMovementSpeedLocomotion(locomotion, IMPETUOUS_WINDS_MOVEMENT_SPEED);
