import type { SunPath } from "#src/models/atmosphere/SunPath";
import type { Vector3 } from "three";

import { MINUTES_PER_DAY } from "#src/clock/constants";

// The sun's direction at a minute of the day, turning evenly round its path: highest at noon at the path's heading,
// Lowest at midnight, and passing a quarter turn east of that heading at six. Written into the vector it is given
export const computeSunDirection = (
  minutes: number,
  { declination, heading, lean }: SunPath,
  sunDirection: Vector3,
): Vector3 => {
  const hourAngle = (minutes / MINUTES_PER_DAY) * Math.PI * 2;
  const rise = Math.cos(declination) * -Math.cos(hourAngle);
  const alongHeading = rise * Math.sin(lean) + Math.sin(declination) * Math.cos(lean);
  const alongEast = Math.cos(declination) * Math.sin(hourAngle);
  return sunDirection.set(
    alongHeading * Math.cos(heading) - alongEast * Math.sin(heading),
    rise * Math.cos(lean) - Math.sin(declination) * Math.sin(lean),
    alongHeading * Math.sin(heading) + alongEast * Math.cos(heading),
  );
};
