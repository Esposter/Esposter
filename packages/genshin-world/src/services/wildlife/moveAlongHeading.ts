import type { GroundPoint } from "genshin-engine";

export const moveAlongHeading = (point: GroundPoint, heading: number, speed: number, stepSeconds: number): void => {
  point.x += Math.sin(heading) * speed * stepSeconds;
  point.z += Math.cos(heading) * speed * stepSeconds;
};
