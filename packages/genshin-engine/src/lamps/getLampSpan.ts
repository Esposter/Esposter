import type { Lamp } from "#src/models/lamps/Lamp";

// How far a lamp's light runs from it along one of the world's axes, backwards and forwards, in metres: its whole reach
// Where its cone holds the axis or it has none, and as far as the cone's side leans that way otherwise
export const getLampSpan = (
  { cone, reach }: Pick<Lamp, "cone" | "reach">,
  axis: 0 | 1 | 2,
): [backwards: number, forwards: number] => {
  if (!cone) return [reach, reach];
  const { direction, outerCosine } = cone;
  const along = direction[axis];
  // The sines of the way's angle from the axis and of the cone's own
  const across = Math.sqrt(Math.max(1 - along * along, 0));
  const outerSine = Math.sqrt(Math.max(1 - outerCosine * outerCosine, 0));
  const getSpan = (lean: number): number =>
    lean >= outerCosine ? reach : reach * Math.max(lean * outerCosine + across * outerSine, 0);
  return [getSpan(-along), getSpan(along)];
};
