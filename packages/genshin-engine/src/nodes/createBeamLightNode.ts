import type { HaloBeam } from "#src/models/atmosphere/HaloBeam";
import type { Node } from "three/webgpu";

import {
  BEAM_BASE_LIGHT,
  BEAM_FALLOFF_POWER,
  BEAM_FALLOFF_RADIUS,
  BEAM_FOOT_FADE,
  BEAM_HEAD_FADE,
  BEAM_HEAD_SHARE,
  BEAM_SIDE_FADE,
  BEAM_STREAK_DRIFT,
  BEAM_STREAK_MEAN,
  BEAM_STREAK_WAVES,
} from "#src/atmosphere/constants";
import { createFalloffNode } from "#src/nodes/createFalloffNode";
import { float, mix, sin, time } from "three/tsl";

// A ray's light at a point of one of its sheets, given across it from its middle and along it from its foot, as the
// Game's ray material computes it: an even light and the streaks drifting over it, both under the ramp along the ray,
// Fading out at its sides, its foot and its head. The kind's own measures are read off the ray, so every kind is one
// Program
export const createBeamLightNode = (
  { baseLight, rampOffset, rampScale, streakLight, streakScale }: Record<keyof HaloBeam, Node<"float">>,
  corner: Node<"vec2">,
): Node<"float"> => {
  const along = corner.y;
  const across = corner.x.div(mix(1, BEAM_HEAD_SHARE, along));
  let streak: Node<"float"> = float(BEAM_STREAK_MEAN);
  for (const { count, drift, swing } of BEAM_STREAK_WAVES) {
    const turns = across
      .mul(0.5 * count)
      .mul(streakScale)
      .add(time.mul(BEAM_STREAK_DRIFT * drift));
    streak = streak.add(sin(turns.mul(2 * Math.PI)).mul(swing));
  }
  const ramp = createFalloffNode(
    along.mul(rampScale).add(rampOffset).sub(0.5).abs().min(0.5),
    BEAM_FALLOFF_RADIUS,
    BEAM_FALLOFF_POWER,
  );
  const sides = float(1).sub(across.abs()).div(BEAM_SIDE_FADE).saturate();
  const ends = along.div(BEAM_FOOT_FADE).saturate().mul(float(1).sub(along).div(BEAM_HEAD_FADE).saturate());
  return baseLight.mul(BEAM_BASE_LIGHT).add(streak.mul(streakLight)).mul(ramp).mul(sides).mul(ends);
};
