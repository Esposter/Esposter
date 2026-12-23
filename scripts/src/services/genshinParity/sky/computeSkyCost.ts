import type { ParityPassReading } from "#src/models/genshinParity/shared/ParityPassReading";

// How heavily a reading worse than the shipped sky's weighs beside the readings' own misses
const WORSE_WEIGHT = 1000;
// What a sky's readings cost a solve: the sum of each over its gate and squared, and, far heavier, how far any stands
// Past both its gate and the shipped sky's own reading, weighed in proportion, since squared it would let a small slip
// Through. A solve ships only where no gate held fails and every reading
// Past its gate moves nearer, and the plain sum alone trades one reading for another
export const computeSkyCost = (
  readings: readonly Extract<ParityPassReading, { value: number }>[],
  shippedReadings: readonly Extract<ParityPassReading, { value: number }>[],
): number =>
  readings.reduce((sum, { gate, value }, index) => {
    const limit = Math.max(gate, shippedReadings[index]?.value ?? 0, Number.EPSILON);
    const miss = value / Math.max(gate, Number.EPSILON);
    const worse = Math.max(value / limit - 1, 0);
    return sum + miss ** 2 + WORSE_WEIGHT * worse;
  }, 0);
