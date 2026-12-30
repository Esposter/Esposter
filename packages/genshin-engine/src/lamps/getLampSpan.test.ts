import { getLampSpan } from "#src/lamps/getLampSpan";
import { describe, expect, test } from "vitest";

describe(getLampSpan, () => {
  const reach = 2;
  // A lamp looking along x, an eighth of a turn to either side
  const cone = { direction: [1, 0, 0], innerCosine: 1, outerCosine: Math.SQRT1_2 } as const;

  test("a lamp with no cone runs its whole reach both ways", () => {
    expect.hasAssertions();

    expect(getLampSpan({ reach }, 0)).toStrictEqual([reach, reach]);
  });

  test("a lamp runs its whole reach the way it looks, and none behind it", () => {
    expect.hasAssertions();

    expect(getLampSpan({ cone, reach }, 0)).toStrictEqual([0, reach]);
  });

  test("a lamp runs as far aside as its cone's side leans", () => {
    expect.hasAssertions();

    const outerSine = Math.sqrt(1 - cone.outerCosine * cone.outerCosine);

    expect(getLampSpan({ cone, reach }, 1)).toStrictEqual([reach * outerSine, reach * outerSine]);
  });
});
